import rclpy
from rclpy.node import Node
from std_msgs.msg import String
from geometry_msgs.msg import Twist

class StartMissionNode(Node):
    def __init__(self):
        super().__init__('start_mission_node')
        self.publisher_ = self.create_publisher(Twist, 'cmd_vel', 10)

        # écoute le canal de commandes de mission
        self.sub = self.create_subscription(
            String, 'start_mission', self.cmd_cb, 10
        )

        self.active = False
        # publie régulièrement le Twist (p.ex. 10 Hz)
        self.timer = self.create_timer(0.1, self.publish_forward)

    def cmd_cb(self, msg: String):
        data = msg.data.strip().lower()
        if data == 'start':
            self.active = True
            self.get_logger().info('Start mission: forward motion ENABLED')

    def publish_forward(self):
        if not self.active:
            return
        twist = Twist()
        twist.linear.x = 4.0  # ajuste la vitesse selon ton robot/simu
        self.publisher_.publish(twist)

def main(args=None):
    rclpy.init(args=args)
    node = StartMissionNode()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()