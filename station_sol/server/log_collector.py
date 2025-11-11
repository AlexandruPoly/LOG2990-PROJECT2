import asyncio
import logging
from datetime import datetime

from rclpy.node import Node
from rcl_interfaces.msg import Log as ROSLog

from models.log import Log
from database.database import add_log_db
from websocket.manager_ws import send_logs
import websocket.manager_ws as manager_ws


logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(threadName)s] %(message)s",
    handlers=[logging.StreamHandler()],
)

LEVEL_MAP = {
    ROSLog.DEBUG: "DEBUG",
    ROSLog.INFO: "INFO",
    ROSLog.WARN: "WARN",
    ROSLog.ERROR: "ERROR",
    ROSLog.FATAL: "FATAL",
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
        print("[LogCollector] Initialized")
        self.loop = loop or asyncio.get_event_loop()
        self.subscription = self.create_subscription(
            ROSLog, "/rosout", self.listener_callback, 10
        )

    def listener_callback(self, msg: ROSLog):
        print(f"[ROSLOG] {msg.name}: {msg.msg}", flush=True)
        log_entry = Log(
            timestamp=datetime.fromtimestamp(
                msg.stamp.sec + msg.stamp.nanosec * 1e-9
            ),
            level=LEVEL_MAP.get(msg.level, str(msg.level)),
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
            active = manager_ws.get_active_connections('logs')
            print(f"active log connections : {active}", flush=True)
            asyncio.run_coroutine_threadsafe(send_logs(payload), self.loop)
