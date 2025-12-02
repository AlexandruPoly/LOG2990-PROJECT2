from rclpy.node import Node
from nav_msgs.msg import OccupancyGrid
import math
import rclpy
from geometry_msgs.msg import PoseStamped
from rclpy.qos import (
    QoSProfile,
    ReliabilityPolicy,
    DurabilityPolicy,
    HistoryPolicy
)
from tf2_ros import Buffer, TransformListener, LookupException, ConnectivityException, ExtrapolationException
from rclpy.time import Time
import numpy as np
import asyncio
from websocket.manager_ws import manager, Channel
from models.map import Map
from database.database import add_map_db


class MapManager(Node):
    def __init__(self, server_dispatcher=None):
        super().__init__('map_manager')
        self.loop = asyncio.get_event_loop()
        self.server_dispatcher = server_dispatcher
        self.start_positions_recorded = set()
        
        # TF pour transformer les poses vers world
        self.tf_buffer = Buffer()
        self.tf_listener = TransformListener(self.tf_buffer, self)
        self.target_frame = 'world'

        # Store map origins for coordinate transformation
        self.merged_map_origin = None  # Origin of merged /map
        self.local_map_origins = {}    # Origins of local maps (limo1/map, limo2/map)

        qos_map = QoSProfile(
            reliability=ReliabilityPolicy.RELIABLE,
            durability=DurabilityPolicy.TRANSIENT_LOCAL,
            history=HistoryPolicy.KEEP_LAST,
            depth=10
        )

        qos_pose = QoSProfile(
            reliability=ReliabilityPolicy.BEST_EFFORT,
            durability=DurabilityPolicy.VOLATILE,
            history=HistoryPolicy.KEEP_LAST,
            depth=5
        )

        # --- MAP SUBS ---
        self.sub_robot1 = self.create_subscription(
            OccupancyGrid, '/world', self.map_callback_limo1, qos_map
        )

        self.sub_robot2 = self.create_subscription(
            OccupancyGrid, '/limo2/map', self.map_callback_limo2, qos_map
        )

        # Merged/global map (si tu veux l’afficher distinctement côté client)
        self.sub_merged = self.create_subscription(
            OccupancyGrid, '/world', self.map_callback_merged, qos_map
        )

        # --- ROBOT POSE SUBS ---
        self.pose1 = self.create_subscription(
            PoseStamped, '/limo1/tracked_pose', self.pose_callback_limo1, qos_pose
        )

        self.pose2 = self.create_subscription(
            PoseStamped, '/limo2/tracked_pose', self.pose_callback_limo2, qos_pose
        )

        self.map_data = {"limo1": None, "limo2": None, "merged": None}

    # ---------- TF TRANSFORMATION ----------

    def _to_world(self, msg: PoseStamped) -> PoseStamped:
        """Transforme une pose vers le frame world."""
        source_frame = msg.header.frame_id or ''

        if source_frame == '' or source_frame == self.target_frame:
            return msg

        try:
            tf = self.tf_buffer.lookup_transform(
                self.target_frame,
                source_frame,
                Time(),
                timeout=rclpy.duration.Duration(seconds=0.1)
            )
            
            tx = tf.transform.translation.x
            ty = tf.transform.translation.y
            
            q = tf.transform.rotation
            tf_yaw = math.atan2(2.0 * (q.w * q.z + q.x * q.y), 1.0 - 2.0 * (q.y * q.y + q.z * q.z))
            
            px = msg.pose.position.x
            py = msg.pose.position.y
            pq = msg.pose.orientation
            p_yaw = math.atan2(2.0 * (pq.w * pq.z + pq.x * pq.y), 1.0 - 2.0 * (pq.y * pq.y + pq.z * pq.z))
            
            new_x = math.cos(tf_yaw) * px - math.sin(tf_yaw) * py + tx
            new_y = math.sin(tf_yaw) * px + math.cos(tf_yaw) * py + ty
            new_yaw = p_yaw + tf_yaw
            
            result = PoseStamped()
            result.header.stamp = msg.header.stamp
            result.header.frame_id = self.target_frame
            result.pose.position.x = new_x
            result.pose.position.y = new_y
            result.pose.position.z = msg.pose.position.z
            result.pose.orientation.z = math.sin(new_yaw / 2.0)
            result.pose.orientation.w = math.cos(new_yaw / 2.0)
            
            return result
            
        except (LookupException, ConnectivityException, ExtrapolationException) as e:
            self.get_logger().warn(f"TF {source_frame} -> {self.target_frame} failed: {e}")
            return msg

    # ---------- MAP CALLBACKS ----------

    def map_callback_limo1(self, msg: OccupancyGrid):
        self.map_data["limo1"] = msg
        # Store local map origin for coordinate transform
        self.local_map_origins["limo1"] = {
            "x": msg.info.origin.position.x,
            "y": msg.info.origin.position.y,
            "frame": msg.header.frame_id
        }
        self.send_map_update("limo1", msg)

    def map_callback_limo2(self, msg: OccupancyGrid):
        self.map_data["limo2"] = msg
        # Store local map origin for coordinate transform
        self.local_map_origins["limo2"] = {
            "x": msg.info.origin.position.x,
            "y": msg.info.origin.position.y,
            "frame": msg.header.frame_id
        }
        self.send_map_update("limo2", msg)

    def map_callback_merged(self, msg: OccupancyGrid):
        # store merged map under a separate key and broadcast as 'merged'
        self.map_data["merged"] = msg
        self.send_map_update("merged", msg)

    def send_map_update(self, robot: str, msg: OccupancyGrid):
        arr = np.array(msg.data, dtype=np.int8)
        arr = arr.reshape(msg.info.height, msg.info.width)

        # ROS OccupancyGrid: -1=unknown, 0=free, 100=occupied
        # Convert to grayscale: 0=occupied(black), 255=free(white), 127=unknown(gray)
        # Invert so that occupied cells are black (like RViz)
        arr_normalized = np.zeros_like(arr, dtype=np.uint8)
        arr_normalized[arr == -1] = 127  # unknown -> gray
        arr_normalized[arr == 0] = 255   # free -> white
        arr_normalized[arr > 0] = np.maximum(
            0, 255 - arr[arr > 0] * 2.55
        ).astype(np.uint8)  # occupied -> darker

        # Yaw de l’origine de la map
        orientation = msg.info.origin.orientation
        siny_cosp = 2 * (orientation.w * orientation.z + orientation.x * orientation.y)
        cosy_cosp = 1 - 2 * (orientation.y * orientation.y + orientation.z * orientation.z)
        origin_yaw = math.atan2(siny_cosp, cosy_cosp)
        
        # Sauvegarde en DB
        map_entry = Map(
            robot=robot,
            width=msg.info.width,
            height=msg.info.height,
            resolution=msg.info.resolution,
            origin_x=msg.info.origin.position.x,
            origin_y=msg.info.origin.position.y,
            data=arr_normalized.tolist()
        )
        add_map_db(map_entry)

        # Payload conforme à WsMapUpdate (clé "type" incluse)
        payload = {
            "type": "map_update",
            "robot": robot,
            "width": msg.info.width,
            "height": msg.info.height,
            "resolution": msg.info.resolution,
            "origin_x": msg.info.origin.position.x,
            "origin_y": msg.info.origin.position.y,
            "origin_yaw": origin_yaw,
            "data": arr_normalized.tolist()
        }

        # IMPORTANT : on passe bien Channel.MAPS (enum), comme attendu par broadcast
        asyncio.run_coroutine_threadsafe(
            manager.broadcast(Channel.MAPS, payload),
            self.loop,
        )

    # ---------- POSE CALLBACKS ----------

    def pose_callback_limo1(self, msg: PoseStamped):
        self.send_pose_update("limo1", msg)

    def pose_callback_limo2(self, msg: PoseStamped):
        self.send_pose_update("limo2", msg)

    def send_pose_update(self, robot: str, msg: PoseStamped):
        # Transformer vers world
        world_pose = self._to_world(msg)
        
        x = world_pose.pose.position.x
        y = world_pose.pose.position.y

        # Convert quaternion to yaw
        q = world_pose.pose.orientation
        yaw = math.atan2(
            2.0 * (q.w * q.z + q.x * q.y),
            1.0 - 2.0 * (q.y * q.y + q.z * q.z)
        )

        # Premier pose -> on « lock » la position de départ côté serveur
        if robot not in self.start_positions_recorded:
            if self.server_dispatcher is not None:
                self.server_dispatcher.set_start_position(robot, merged_x, merged_y, merged_yaw)
                self.start_positions_recorded.add(robot)

        payload = {
            "robot": robot,
            "x": x,
            "y": y,
            "yaw": yaw,
            "frame_id": self.target_frame
        }

        asyncio.run_coroutine_threadsafe(
            manager.broadcast(Channel.ROBOTS_POSE, payload),
            self.loop,
        )
    # inverse of map_converter
    def transform_pose_to_merged(self, robot, x, y, yaw):
        """
        Transform robot pose from local map frame to merged map frame.
        
        The tracked_pose (x, y) is in the local map's frame (e.g., limo1/map).
        The client displays on the merged map which has a different origin.
        
        Since both maps represent the same physical space, but with different origins:
        - Local map origin: where (0,0) of local map is in world
        - Merged map origin: where (0,0) of merged map is in world
        
        To convert: world_pos = local_origin + local_coords
        For merged display: the client will subtract merged_origin
        So we need to offset the pose by the difference in origins.
        
        Actually, the poses from cartographer are already in world coordinates
        (relative to where the robot started mapping). The issue is that
        the merged map might have a different origin.
        
        Simple fix: offset by (local_origin - merged_origin)
        """
        # If we don't have required data, return original coordinates
        if robot not in self.local_map_origins or self.merged_map_origin is None:
            return x, y, yaw

        local_origin = self.local_map_origins[robot]
        
        # The pose is in local map coordinates
        # To display on merged map, we need to account for origin difference
        # new_pos = pose + local_origin - merged_origin
        offset_x = local_origin["x"] - self.merged_map_origin["x"]
        offset_y = local_origin["y"] - self.merged_map_origin["y"]
        
        new_x = x + offset_x
        new_y = y + offset_y
        
        return new_x, new_y, yaw
