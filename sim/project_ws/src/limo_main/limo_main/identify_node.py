import rclpy
from rclpy.node import Node
from std_msgs.msg import String
from geometry_msgs.msg import Twist

class IdentifyNode(Node):
    def __init__(self):
        super().__init__('identify_node')
        self.publisher_ = self.create_publisher(Twist, 'cmd_vel', 10)

        # Abonné à "identify"
        self.subscription = self.create_subscription(
            String, "identify", self.start_identify, 10
        )

        self.timer = None
        self.start_time = None
        self.duration = 4.0  # seconds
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
            self.publisher_.publish(Twist())  # stop
            self.done = True
            self.timer.cancel()
            self.get_logger().info('Identification rotation finished.')

def main(args=None):
    rclpy.init(args=args)
    node = IdentifyNode()
    try:
        rclpy.spin(node)
    finally:
        node.destroy_node()
        rclpy.shutdown()
if __name__ == '__main__':
    main()