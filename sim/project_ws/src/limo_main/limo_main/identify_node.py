import rclpy
from rclpy.node import Node
from geometry_msgs.msg import Twist
import time

class IdentifyNode(Node):
    def __init__(self):
        super().__init__('identify_node')
        self.publisher_ = self.create_publisher(Twist, 'cmd_vel', 10)
        self.timer = self.create_timer(0.1, self.publish_twist)
        self.start_time = self.get_clock().now().seconds_nanoseconds()[0]
        self.duration = 4.0  # seconds to rotate (adjust for your robot)
        self.done = False

    def publish_twist(self):
        now = self.get_clock().now().seconds_nanoseconds()[0]
        if now - self.start_time < self.duration:
            twist = Twist()
            twist.angular.z = 0.8  # rad/s, adjust for your robot
            self.publisher_.publish(twist)
        elif not self.done:
            self.publisher_.publish(Twist())  # stop
            self.done = True
            self.get_logger().info('Identification rotation finished.')


def main(args=None):
    rclpy.init(args=args)
    node = IdentifyNode()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
