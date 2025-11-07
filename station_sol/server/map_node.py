from rclpy.node import Node
from nav_msgs.msg import OccupancyGrid
import numpy as np
import asyncio
from websocket import manager_ws 

class MapNode(Node):
    def __init__(self):
        super().__init__('map_node')

        self.sub_robot1 = self.create_subscription(
            OccupancyGrid, '/limo1/map', self.map_callback_limo1, 10)
        self.sub_robot2 = self.create_subscription(
            OccupancyGrid, '/limo2/map', self.map_callback_limo2, 10)

        self.map_data = {"limo1": None, "limo2": None}

    def map_callback_limo1(self, msg):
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

        payload = {
            "type": "map_update",
            "robot": robot,
            "width": msg.info.width,
            "height": msg.info.height,
            "resolution": msg.info.resolution,
            "origin": {
                "x": msg.info.origin.position.x,
                "y": msg.info.origin.position.y
            },
            "data": arr_normalized.tolist()  # or base64 string for image
        }

        self.logger().info(f"[map_node] Sending map update for {robot} : {payload}")

        asyncio.get_running_loop().create_task(manager_ws.send_maps(payload))
