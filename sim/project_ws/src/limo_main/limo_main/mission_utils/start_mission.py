import rclpy
from rclpy.node import Node
from std_msgs.msg import String
from geometry_msgs.msg import Twist

class StartMissionNode(Node):
    def __init__(self):
        super().__init__('StartMission_node')
        self.publisher_ = self.create_publisher(Twist, 'cmd_vel', 10)

        # Abonné à "start_mission"
        self.subscription = self.create_subscription(
            String, "start_mission", self.start_StartMission, 10
        )

        self.timer = None
        self.start_time = None
        self.done = False

    def start_mission(self, msg: String):
        if msg.data == "start":
            self.get_logger().info("Start mission command received, starting rotation.")
            self.start_time = self.get_clock().now().seconds_nanoseconds()[0]
            self.done = False
            # lance timer
            self.timer = self.create_timer(0.1, self.publish_roll)

    def publish_roll(self):
        now = self.get_clock().now().seconds_nanoseconds()[0]
        if now - self.start_time < self.duration:
            twist = Twist()
            twist.linear.x = 2.0
            self.publisher_.publish(twist)
        elif not self.done:
            self.publisher_.publish(Twist())  # stop
            self.done = True
            self.timer.cancel()
            self.get_logger().info('Start mission finished.')

def main(args=None):
    rclpy.init(args=args)
    node = StartMissionNode()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()
if __name__ == '__main__':
    main()