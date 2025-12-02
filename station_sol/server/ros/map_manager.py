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

    # ---------- MAP CALLBACKS ----------

    def map_callback_limo1(self, msg: OccupancyGrid):
        self.map_data["limo1"] = msg
        self.send_map_update("limo1", msg)

    def map_callback_limo2(self, msg: OccupancyGrid):
        self.map_data["limo2"] = msg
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
        x = msg.pose.position.x
        y = msg.pose.position.y

        # Convert quaternion to yaw
        q = msg.pose.orientation
        yaw = math.atan2(
            2.0 * (q.w * q.z + q.x * q.y),
            1.0 - 2.0 * (q.y * q.y + q.z * q.z)
        )

        # Premier pose -> on « lock » la position de départ côté serveur
        if robot not in self.start_positions_recorded:
            if self.server_dispatcher is not None:
                self.server_dispatcher.set_start_position(robot, x, y, yaw)
                self.start_positions_recorded.add(robot)

        # Payload cohérent avec WsRobotPose (adapter si ton schema a un champ "type")
        payload = {
            "robot": robot,
            "x": x,
            "y": y,
            "yaw": yaw
        }

        asyncio.run_coroutine_threadsafe(
            manager.broadcast(Channel.ROBOTS_POSE, payload),
            self.loop,
        )