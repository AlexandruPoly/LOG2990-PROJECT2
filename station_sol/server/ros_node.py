import threading
import rclpy
from rclpy.node import Node
from std_msgs.msg import String
import json

class ServerNode(Node):
    def __init__(self):
        super().__init__('server_node')

class ROSServer:
    def __init__(self):
        rclpy.init()
        self.node = ServerNode()
        self.publisher = self.node.create_publisher(String, "/commands", 10)

        self.thread = threading.Thread(target=rclpy.spin, args=(self.node,), daemon=True)
        self.thread.start()

    def send_command(self, target: str, command: str):
        """
        target: "all", "robot1", "robot2", ...
        command: e.g. "START_MISSION", "STOP_MISSION", "IDENTIFY"
        """
        msg = String()
        msg.data = json.dumps({"target": target, "command": command})
        self.publisher.publish(msg)
        self.node.get_logger().info(f"Published {command} to {target}")

# Global ROS server instance
ros_server = ROSServer()
