import rclpy
from rclpy.node import Node
from std_msgs.msg import String
import json

class DispatchNode(Node):
    def __init__(self, robot_id: str):
        super().__init__('dispatch_node')
        self.robot_id = robot_id

        # Subscrition to global UI commands
        self.subscription = self.create_subscription(
            String, "/commands", self.command_callback, 10
        )

        # Publisher vers le node Identify
        self.identify_pub = self.create_publisher(String, "identify", 10)

        self.get_logger().info(f"{self.robot_id} DispatchNode started, listening for /commands")

    def command_callback(self, msg: String):
        try:
            data = json.loads(msg.data)
            target = data["target"]
            command = data["command"]

            if target in ["all", self.robot_id]:
                self.get_logger().info(f"Executing {command}")
                if command == "IDENTIFY":
                    self.identify_pub.publish(String(data="start"))
                elif command == "STOP_MISSION":
                    # Ici tu pourrais publier sur stop_mission/cmd
                    pass
        except Exception as e:
            self.get_logger().error(f"Failed to parse command: {e}")


def main(args=None):
    rclpy.init(args=args)
    node = DispatchNode(robot_id="limo_1")  # ou param Launch
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()