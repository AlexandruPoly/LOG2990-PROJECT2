from rclpy.node import Node
from nav_msgs.msg import OccupancyGrid
import math
from geometry_msgs.msg import PoseStamped
from rclpy.qos import (
    QoSProfile,
    ReliabilityPolicy,
    DurabilityPolicy,
    HistoryPolicy
)
from tf2_ros import Buffer, TransformListener, LookupException, ConnectivityException, ExtrapolationException
from tf2_geometry_msgs import do_transform_pose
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
        self.start_positions_recorded = set()  # Track which robots have start position recorded
        self.tf_buffer = Buffer()
        self.tf_listener = TransformListener(self.tf_buffer, self)
        self.target_frame = 'world'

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
            OccupancyGrid, '/world', self.map_callback_limo1, qos_map)

        self.sub_robot2 = self.create_subscription(
            OccupancyGrid, '/limo2/map', self.map_callback_limo2, qos_map)

        # Also listen to merged/global map topic (if present)
        self.sub_merged = self.create_subscription(
            OccupancyGrid, '/world', self.map_callback_merged, qos_map)

        # --- ROBOT POSE SUBS ---
        self.pose1 = self.create_subscription(
            PoseStamped, '/limo1/tracked_pose', self.pose_callback_limo1, qos_pose)

        self.pose2 = self.create_subscription(
            PoseStamped, '/limo2/tracked_pose', self.pose_callback_limo2, qos_pose)

        self.map_data = {"limo1": None, "limo2": None}

    def map_callback_limo1(self, msg):
        self.map_data["limo1"] = msg
        self.send_map_update("limo1", msg)

    def map_callback_limo2(self, msg):
        self.map_data["limo2"] = msg
        self.send_map_update("limo2", msg)

    def map_callback_merged(self, msg):
        # store merged map under a separate key and broadcast as 'merged'
        self.map_data["merged"] = msg
        self.send_map_update("merged", msg)
    
    def _to_world(self, msg: PoseStamped) -> PoseStamped:
        """
        Transforme une pose depuis son frame source vers 'world'.
        Si la TF n'est pas disponible, on renvoie la pose originale.
        """
        source_frame = msg.header.frame_id or ''
        target = self.target_frame

        if source_frame == '' or source_frame == target:
            # Pas de frame ou déjà dans world : on ne touche pas
            return msg

        try:
            tf = self.tf_buffer.lookup_transform(
                target,         # world
                source_frame,   # ex: limo1/map
                Time()          # temps le plus récent
            )
            return do_transform_pose(msg, tf)
        except (LookupException, ConnectivityException, ExtrapolationException) as e:
            # Fix simple : on log et on ne fait PAS crasher la node
            self.get_logger().warn(
                f"[MapManager] Impossible de transformer {source_frame} -> {target} : {e}. "
                f"On garde la pose originale."
            )
            return msg

    def send_map_update(self, robot, msg):
        arr = np.array(msg.data, dtype=np.int8)
        arr = arr.reshape(msg.info.height, msg.info.width)

        # ROS OccupancyGrid: -1=unknown, 0=free, 100=occupied
        # Convert to grayscale: 0=occupied(black), 255=free(white), 127=unknown(gray)
        # Invert so that occupied cells are black (like RViz)
        arr_normalized = np.zeros_like(arr, dtype=np.uint8)
        arr_normalized[arr == -1] = 127  # unknown -> gray
        arr_normalized[arr == 0] = 255   # free -> white
        arr_normalized[arr > 0] = np.maximum(0, 255 - arr[arr > 0] * 2.55).astype(np.uint8)  # occupied -> black

        # Extract yaw from quaternion
        orientation = msg.info.origin.orientation
        siny_cosp = 2 * (orientation.w * orientation.z + orientation.x * orientation.y)
        cosy_cosp = 1 - 2 * (orientation.y * orientation.y + orientation.z * orientation.z)
        origin_yaw = math.atan2(siny_cosp, cosy_cosp)
        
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

        asyncio.run_coroutine_threadsafe(
            manager.broadcast(Channel.MAPS, payload),
            self.loop,
        )

    def pose_callback_limo1(self, msg: PoseStamped):
        self.send_pose_update("limo1", msg)

    def pose_callback_limo2(self, msg: PoseStamped):
        self.send_pose_update("limo2", msg)

    def send_pose_update(self, robot, msg: PoseStamped):
        # On passe par _to_world, mais si TF foire, ça renvoie l'original
        world_pose = self._to_world(msg)

        x = world_pose.pose.position.x
        y = world_pose.pose.position.y

        q = world_pose.pose.orientation
        yaw = math.atan2(
            2.0 * (q.w * q.z + q.x * q.y),
            1.0 - 2.0 * (q.y * q.y + q.z * q.z)
        )

        if robot not in self.start_positions_recorded:
            if self.server_dispatcher is not None:
                self.server_dispatcher.set_start_position(robot, x, y, yaw)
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