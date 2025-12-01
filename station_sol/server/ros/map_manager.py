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
            OccupancyGrid, '/limo1/map', self.map_callback_limo1, qos_map)

        self.sub_robot2 = self.create_subscription(
            OccupancyGrid, '/limo2/map', self.map_callback_limo2, qos_map)

        # Also listen to merged/global map topic (if present)
        self.sub_merged = self.create_subscription(
            OccupancyGrid, '/map', self.map_callback_merged, qos_map)

        # --- ROBOT POSE SUBS ---
        self.pose1 = self.create_subscription(
            PoseStamped, '/limo1/tracked_pose', self.pose_callback_limo1, qos_pose)

        self.pose2 = self.create_subscription(
            PoseStamped, '/limo2/tracked_pose', self.pose_callback_limo2, qos_pose)

        self.map_data = {"limo1": None, "limo2": None}

    def map_callback_limo1(self, msg):
        self.map_data["limo1"] = msg
        # Store local map origin for coordinate transform
        self.local_map_origins["limo1"] = {
            "x": msg.info.origin.position.x,
            "y": msg.info.origin.position.y,
            "frame": msg.header.frame_id
        }
        self.send_map_update("limo1", msg)

    def map_callback_limo2(self, msg):
        self.map_data["limo2"] = msg
        # Store local map origin for coordinate transform
        self.local_map_origins["limo2"] = {
            "x": msg.info.origin.position.x,
            "y": msg.info.origin.position.y,
            "frame": msg.header.frame_id
        }
        self.send_map_update("limo2", msg)

    def map_callback_merged(self, msg):
        # Store merged map origin for coordinate transform
        self.merged_map_origin = {
            "x": msg.info.origin.position.x,
            "y": msg.info.origin.position.y,
            "frame": msg.header.frame_id
        }
        # store merged map under a separate key and broadcast as 'merged'
        self.map_data["merged"] = msg
        self.send_map_update("merged", msg)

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
        x = msg.pose.position.x
        y = msg.pose.position.y

        # Convert quaternion to yaw
        q = msg.pose.orientation
        yaw = math.atan2(
            2.0 * (q.w * q.z + q.x * q.y),
            1.0 - 2.0 * (q.y * q.y + q.z * q.z)
        )

        # Transform pose from local frame to merged map frame (inverse of map_converter)
        merged_x, merged_y, merged_yaw = self.transform_pose_to_merged(robot, x, y, yaw)

        # Record start position if this is the first pose received for this robot
        if robot not in self.start_positions_recorded:
            if self.server_dispatcher is not None:
                self.server_dispatcher.set_start_position(robot, merged_x, merged_y, merged_yaw)
                self.start_positions_recorded.add(robot)

        payload = {
            "robot": robot,
            "x": merged_x,
            "y": merged_y,
            "yaw": merged_yaw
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
