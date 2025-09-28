import rclpy
from rclpy.node import Node
from std_msgs.msg import String
from geometry_msgs.msg import Twist

class MissionNode(Node):
    def __init__(self):
        super().__init__('mission_node')
        self.publisher_ = self.create_publisher(Twist, 'cmd_vel', 10)

        # écoute start et stop sur les deux topics
        self.sub_start = self.create_subscription(
            String, 'start_mission', self.cmd_cb, 10
        )
        self.sub_stop = self.create_subscription(
            String, 'stop_mission', self.cmd_cb, 10
        )

        self.active = False
        self.timer = self.create_timer(0.1, self.publish_forward)

    def cmd_cb(self, msg: String):
        data = msg.data.strip().lower()
        if data == 'start':
            self.active = True
            self.get_logger().info('Start mission: forward motion ENABLED')
        elif data == 'stop':
            self.active = False
            # publie un twist nul pour couper immédiatement
            self.publisher_.publish(Twist())
            self.get_logger().info('Stop mission: forward motion DISABLED')

    def publish_forward(self):
        if not self.active:
            return
        twist = Twist()
        twist.linear.x = 1.0  # adapte la vitesse
        self.publisher_.publish(twist)

def main(args=None):
    rclpy.init(args=args)
    node = MissionNode()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()