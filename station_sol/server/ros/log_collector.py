import asyncio
from datetime import datetime

from rclpy.node import Node
from rcl_interfaces.msg import Log as ROSLog

from models.log import Log
from database.database import add_log_db
from websocket.manager_ws import manager, Channel

# Removed circular import: from main import app.state.robot_manager as robot_manager

LEVEL_MAP = {
    10: "DEBUG",
    20: "INFO",
    30: "WARN",
    40: "ERROR",
    50: "FATAL",
}

UNFOLLOWED_NODES = [
    "limo1.local_costmap.local_costmap",
    "limo1.global_costmap.global_costmap",
    "limo2.local_costmap.local_costmap",
    "limo2.global_costmap.global_costmap",
    "limo1.planner_server",
    "limo2.planner_server",
    "limo1.controller_server",
    "limo2.controller_server",
]


class LogCollector(Node):
    def __init__(self, loop: asyncio.AbstractEventLoop = None):
        super().__init__("log_collector")
        self.loop = loop or asyncio.get_event_loop()
        self.subscription = self.create_subscription(
            ROSLog, "/rosout", self.listener_callback, 10
        )
        self.robot_manager = None

    def listener_callback(self, msg: ROSLog):
        timestamp = datetime.fromtimestamp(msg.stamp.sec + msg.stamp.nanosec * 1e-9)
        level = LEVEL_MAP.get(msg.level, str(msg.level))
        
        # Format: [TIMESTAMP] [LEVEL] node_name | message
        print(f"[{timestamp.strftime('%Y-%m-%d %H:%M:%S')}] [{level:5s}] {msg.name:50s} | {msg.msg}", flush=True)
        
        log_entry = Log(
            timestamp=timestamp,
            level=level,
            node=msg.name,
            message=msg.msg,
        )

        add_log_db(log_entry)

        payload = {
            "timestamp": log_entry.timestamp.isoformat(),
            "level": log_entry.level,
            "node": log_entry.node,
            "message": log_entry.message,
        }

        if payload["node"] not in UNFOLLOWED_NODES:
            asyncio.run_coroutine_threadsafe(
                manager.broadcast(Channel.LOGS, payload), self.loop
            )
        
        # Try to get limo1 robot for debug
        if self.robot_manager:
            robot = self.robot_manager.get("limo1")
            if robot:
                robot.send_ws_update()
