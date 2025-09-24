import os
import threading
import rclpy
from rclpy.node import Node
from std_msgs.msg import String
import json

# Read the node name from environment
node_name = os.environ.get("NODE_NAME", "robot_node")
robot_id = node_name.replace("_node", "")

class RobotNode(Node):
    def __init__(self, robot_id):
        super().__init__(robot_id)
        self.robot_id = robot_id
        self.subscription = self.create_subscription(
            String, "/commands", self.command_callback, 10
        )
        self.get_logger().info(f"{self.robot_id} node started, listening for commands.")

    def command_callback(self, msg: String):
        try:
            data = json.loads(msg.data)
            target = data["target"]
            command = data["command"]

            if target in ["all", self.robot_id]:
                self.get_logger().info(f"Executing {command}")
                if command == "START_MISSION":
                    pass  # Implement start mission logic
                elif command == "STOP_MISSION":
                    pass  # Implement stop mission logic
        except Exception as e:
            self.get_logger().error(f"Failed to parse command: {e}")

def main():
    rclpy.init()
    node = RobotNode(robot_id=robot_id)

    # Spin in background thread so Docker container stays alive
    def spin():
        rclpy.spin(node)

    thread = threading.Thread(target=spin, daemon=True)
    thread.start()

    # Keep main thread alive
    try:
        while True:
            pass
    except KeyboardInterrupt:
        rclpy.shutdown()

if __name__ == "__main__":
    main()
