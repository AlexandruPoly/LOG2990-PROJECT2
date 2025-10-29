import json
import rclpy
from rclpy.node import Node
from std_msgs.msg import String

class DispatchNode(Node):
    def __init__(self):
        super().__init__('dispatch_node')
        self.declare_parameter('robot_id', '')
        rid = self.get_parameter('robot_id').get_parameter_value().string_value
        if not rid:
            ns = self.get_namespace().strip('/')
            rid = ns if ns else 'default'
        self.robot_id = rid

        self.subscription = self.create_subscription(
            String, '/commands', self.command_callback, 10
        )

        # Listen for identify completion
        self.done_sub = self.create_subscription(
            String, 'done', self.on_done, 10
        )

        self.identify_pub = self.create_publisher(String, 'identify', 10)
        self.start_mission_pub = self.create_publisher(String, 'start_mission', 10)
        self.stop_mission_pub = self.create_publisher(String, 'stop_mission', 10)

        self.get_logger().info(f"[{self.robot_id}] DispatchNode ready (ns={self.get_namespace()})")


        # Publisher d'état (absolu → identique pour tous)
        self.status_pub = self.create_publisher(String, '/fleet/status', 10)

        # État courant
        self.state = 'waiting'
        self.publish_state(self.state)

    def publish_state(self, state: str):
        self.state = state
        msg = String()
        msg.data = json.dumps({"robot_id": self.robot_id, "state": state})
        self.status_pub.publish(msg)
        self.get_logger().info(f"[{self.robot_id}] state → {state}")

    def command_callback(self, msg: String):
        try:
            data = json.loads(msg.data)
            self.get_logger().info(f"Received command: {data}")
            target  = data.get('target', '')
            command = data.get('command', '')
            if target in ('all', self.robot_id):
                self.get_logger().info(f"The target is {target}")
                self.get_logger().info(f"Executing {command} for {self.robot_id}")
                if command == 'IDENTIFY':
                    self.identify_pub.publish(String(data='start'))
                    self.get_logger().info("Published identify start command")
                    self.publish_state('in_action')
                elif command == 'START_MISSION':
                    self.start_mission_pub.publish(String(data='start'))
                    self.get_logger().info("Published start mission command")
                    self.publish_state('in_mission')
                elif command == 'STOP_MISSION':
                    self.stop_mission_pub.publish(String(data='stop'))
                    self.get_logger().info("Published stop mission command")
                    self.publish_state('waiting')
        except Exception as e:
            self.get_logger().error(f"Failed to parse command: {e}")

    def on_done(self, msg: String):
        # When identify finishes, revert state to waiting
        self.get_logger().info("Sequence completed, reverting state to 'waiting'")
        self.publish_state('waiting')

def main(args=None):
    rclpy.init(args=args)
    node = DispatchNode()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()