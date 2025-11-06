from rclpy.node import Node
from nav_msgs.msg import OccupancyGrid
from rclpy.qos import QoSProfile, ReliabilityPolicy, DurabilityPolicy, HistoryPolicy
import numpy as np
import asyncio
from websocket import manager_ws 
from models.map import Map
from database.database import add_map_db

class MapNode(Node):
    def __init__(self):
        super().__init__('map_node')
        self.loop = asyncio.get_event_loop()

        qos = QoSProfile(
            reliability=ReliabilityPolicy.RELIABLE,
            durability=DurabilityPolicy.TRANSIENT_LOCAL,
            history=HistoryPolicy.KEEP_LAST,
            depth=10
        )

        self.sub_robot1 = self.create_subscription(
            OccupancyGrid, '/limo1/map', self.map_callback_limo1, qos)
        self.sub_robot2 = self.create_subscription(
            OccupancyGrid, '/limo2/map', self.map_callback_limo2, qos)

        self.map_data = {"limo1": None, "limo2": None}

    def map_callback_limo1(self, msg):
        print("[MAP_NODE] 🟢 Callback limo1/map triggered!", flush=True)
        self.map_data["limo1"] = msg
        self.send_map_update("limo1", msg)

    def map_callback_limo2(self, msg):
        self.map_data["limo2"] = msg
        self.send_map_update("limo2", msg)

    def send_map_update(self, robot, msg):
        # Convert to numpy array
        arr = np.array(msg.data, dtype=np.int8).reshape(msg.info.height, msg.info.width)

        # Normalize and encode as base64 PNG (optional)
        arr_normalized = np.uint8((arr + 1) * 127.5)  # map -1/0/100 → 0–255 roughly

        map_entry = Map(
            robot_id=robot,
            width=msg.info.width,
            height=msg.info.height,
            resolution=msg.info.resolution,
            origin_x=msg.info.origin.position.x,
            origin_y=msg.info.origin.position.y,
            data=arr_normalized.tolist()
        )

        try:
            add_map_db(map_entry)
            print(f"[MAP_NODE] ✅ Added map for {robot} to DB", flush=True)
        except Exception as e:
            print(f"[MAP_NODE] ❌ Error adding map to DB: {e}", flush=True)

        payload = {
            "type": "map_update",
            "robot": robot,
            "width": msg.info.width,
            "height": msg.info.height,
            "resolution": msg.info.resolution,
            "origin_x": msg.info.origin.position.x,
            "origin_y": msg.info.origin.position.y,
            "data": arr_normalized.tolist()  # or base64 string for image
        }

        asyncio.run_coroutine_threadsafe(manager_ws.send_maps(payload), self.loop)
