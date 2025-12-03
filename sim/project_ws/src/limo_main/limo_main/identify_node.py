import json
import rclpy
from rclpy.node import Node
from std_msgs.msg import String
from geometry_msgs.msg import Twist


class IdentifyNode(Node):
    def __init__(self):
        super().__init__('identify_node')
        self.cmd_vel_pub = self.create_publisher(Twist, 'cmd_vel', 10)
        self.done_pub = self.create_publisher(String, 'done', 10)

        self.subscription = self.create_subscription(
            String, 'identify', self.start_identify, 10
        )

        self.timer = None
        self.start_time = None
        self.duration = 4.0  # seconds
        self.is_identifying = False
        
        self.get_logger().info('IdentifyNode initialized')

    def start_identify(self, msg: String):
        if msg.data != 'start' or self.is_identifying:
            return
            
        self.get_logger().info('Starting identification rotation')
        self.start_time = self.get_clock().now().nanoseconds / 1e9
        self.is_identifying = True
        
        # Cancel existing timer if any
        if self.timer is not None:
            self.timer.cancel()
        self.timer = self.create_timer(0.1, self.rotation_tick)

    def rotation_tick(self):
        elapsed = (self.get_clock().now().nanoseconds / 1e9) - self.start_time
        
        if elapsed < self.duration:
            twist = Twist()
            twist.angular.z = 2.0
            self.cmd_vel_pub.publish(twist)
        else:
            # Stop rotation
            self.cmd_vel_pub.publish(Twist())
            self.timer.cancel()
            self.timer = None
            self.is_identifying = False
            
            self.get_logger().info('Identification rotation finished')
            
            # Publish structured done message
            done_msg = String()
            done_msg.data = json.dumps({
                'event': 'identify_done',
                'success': True,
                'reason': 'completed'
            })
            self.done_pub.publish(done_msg)


def main(args=None):
    rclpy.init(args=args)
    node = IdentifyNode()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()


if __name__ == '__main__':
    main()
