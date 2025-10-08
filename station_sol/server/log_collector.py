import logging
from datetime import datetime
from rclpy.node import Node
from rcl_interfaces.msg import Log as ROSLog
from sqlalchemy.orm import Session
from models.log import Log
from database.database import SessionLocal
from websocket.manager_ws import broadcast
import asyncio

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(threadName)s] %(message)s",
    handlers=[logging.StreamHandler()]
)

LEVEL_MAP = {
    ROSLog.DEBUG: "DEBUG",
    ROSLog.INFO: "INFO",
    ROSLog.WARN: "WARN",
    ROSLog.ERROR: "ERROR",
    ROSLog.FATAL: "FATAL",
}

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
        db: Session = SessionLocal()
        log_entry = Log(
            timestamp=datetime.fromtimestamp(msg.stamp.sec + msg.stamp.nanosec * 1e-9),
            level=LEVEL_MAP.get(msg.level, str(msg.level)),
            node=msg.name,
            message=msg.msg,
        )
        try:
            db.add(log_entry)
            db.commit()
            logging.info(f"[DB] Saved log from {msg.name}: {msg.msg}")

            payload = {
                "timestamp": log_entry.timestamp.isoformat(),
                "level": log_entry.level,
                "node": log_entry.node,
                "message": log_entry.message,
            }

            asyncio.run_coroutine_threadsafe(broadcast(payload), self.loop)

        except Exception as e:
            db.rollback()
            print(f"[DB ERROR] Insert failed: {e}", flush=True)
        finally:
            db.close()
