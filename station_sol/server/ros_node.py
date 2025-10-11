from rclpy.node import Node
from std_msgs.msg import String
import json

class ServerNode(Node):
    def __init__(self):
        super().__init__('server_node')
        # Publisher is created immediately, no extra node/thread needed
        self.publisher = self.create_publisher(String, "/commands", 10)

    def send_command(self, target: str, command: str):
        """Publish a JSON command to /commands."""
        msg = String()
        msg.data = json.dumps({"target": target, "command": command})
        self.publisher.publish(msg)
        self.get_logger().info(f"Published {command} to {target}")
