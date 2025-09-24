import threading
import rclpy
from rclpy.node import Node
from rcl_interfaces.msg import Log as ROSLog
from sqlalchemy.orm import Session
from models.log import Log
from database.database import SessionLocal
from datetime import datetime
import time

LEVEL_MAP = {
    ROSLog.DEBUG: "DEBUG",
    ROSLog.INFO: "INFO",
    ROSLog.WARN: "WARN",
    ROSLog.ERROR: "ERROR",
    ROSLog.FATAL: "FATAL",
}

class LogCollector(Node):
    def __init__(self):
        print("init log collector class")
        super().__init__("log_collector")
        self.subscription = self.create_subscription(
            ROSLog, "/rosout", self.listener_callback, 10
        )

    def listener_callback(self, msg: ROSLog):
        db: Session = SessionLocal()
        log_entry = Log(
            timestamp=datetime.fromtimestamp(
                msg.stamp.sec + msg.stamp.nanosec * 1e-9
            ),
            level=LEVEL_MAP.get(msg.level, str(msg.level)),
            node=msg.name,
            message=msg.msg,
        )
        try:
            db.add(log_entry)
            db.commit()
            print(f"[DB] Saved log from {msg.name}: {msg.msg}")
        except Exception as e:
            db.rollback()
            print(f"[DB ERROR] Insert failed: {e}")
        finally:
            db.close()

def main():
    print("in main : init log collector class")
    rclpy.init()
    node = LogCollector()

    # Spin in background thread
    thread = threading.Thread(target=lambda: rclpy.spin(node), daemon=True)
    thread.start()

    # Keep main thread alive
    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        rclpy.shutdown()
        node.destroy_node()

if __name__ == "__main__":
    main()