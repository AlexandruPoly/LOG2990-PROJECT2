import rclpy
from rclpy.node import Node
from std_msgs.msg import String
from geometry_msgs.msg import Twist


class IdentifyNode(Node):
    def __init__(self):
        super().__init__('identify_node')
        self.publisher_ = self.create_publisher(Twist, 'cmd_vel', 10)
        self.done_pub = self.create_publisher(String, 'done', 10)

        # Abonné à "identify"
        self.subscription = self.create_subscription(
            String, "identify", self.start_identify, 10
        )

        self.timer = None
        self.start_time = None
        self.duration = 4.0  # secondes
        self.done = False

    def start_identify(self, msg: String):
        if msg.data == "start":
            self.get_logger().info("Identification command received, starting rotation.")
            self.start_time = self.get_clock().now().seconds_nanoseconds()[0]
            self.done = False
            # lance timer
            self.timer = self.create_timer(0.1, self.publish_twist)

    def publish_twist(self):
        now = self.get_clock().now().seconds_nanoseconds()[0]
        if now - self.start_time < self.duration:
            twist = Twist()
            twist.angular.z = 2.0
            self.publisher_.publish(twist)
        elif not self.done:
            self.publisher_.publish(Twist())
            self.done = True
            self.timer.cancel()
            self.get_logger().info('Identification rotation finished.')
            # Notify completion so the dispatcher can revert state to 'waiting'
            try:
                self.done_pub.publish(String(data='done'))
            except Exception as e:
                self.get_logger().warn(f'Failed to publish identify_done: {e}')


def main(args=None):
    rclpy.init(args=args)
    node = IdentifyNode()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()


if __name__ == '__main__':
    main()
