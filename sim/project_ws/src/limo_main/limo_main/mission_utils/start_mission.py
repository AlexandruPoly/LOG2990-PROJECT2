#!/usr/bin/env python3
import rclpy
from rclpy.node import Node
from geometry_msgs.msg import Twist
from std_srvs.srv import Empty


class StartMissionNode(Node):
    def __init__(self):
        super().__init__('start_mission_node')
        self.publisher_ = self.create_publisher(Twist, 'cmd_vel', 10)

        self.subscription = self.create_subscription(
            String, "start_mission", self.start_identify, 10
        )
        # stop service
        self.srv = self.create_service(Empty, f'/{self.robot}/stop_mission', self.stop_mission_callback)

        self.get_logger().info(f"Mission started for {self.robot} → publishing to {self.cmd_topic}")

        self.active = True
        self.timer = self.create_timer(0.5, self._on_timer)

    def _on_timer(self):
        if not self.active:
            return
        msg = Twist()
        msg.linear.x = 2.0 
        self.publisher_.publish(msg)
        
    def stop_mission_callback(self, request, response):
        self.get_logger().info(f"Stop requested for {self.robot}")
        self.active = False
        self._stop_now()
        return response

    def _stop_now(self):
        self.publisher_.publish(Twist())
        self.get_logger().info(f"{self.robot} stopped")

def main(args=None):
    rclpy.init(args=args)
    node = StartMissionNode()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()