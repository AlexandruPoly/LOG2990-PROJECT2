#!/usr/bin/env python3
import rclpy
from rclpy.node import Node
from geometry_msgs.msg import Twist
from std_srvs.srv import Empty
import time

class IdentificationNode(Node):
    def __init__(self, robot: str = 'limo1'):
        super().__init__('identification_node')

        # robot parameter (override if provided by ros2 launch/run)
        self.declare_parameter('robot', robot)
        self.robot = self.get_parameter('robot').get_parameter_value().string_value

        # publisher to the correct topic
        self.cmd_topic = f'/{self.robot}/cmd_vel'
        self.publisher_ = self.create_publisher(Twist, self.cmd_topic, 10)

        self.sequence = [
            (0.5, 2.0),
            (1.0, -2.0),
            (1.0, 2.0),
            (0.5, -2.0),
        ]
        self.current_step = 0
        self.start_time = self.get_clock().now().seconds_nanoseconds()[0]

        self.timer = self.create_timer(0.1, self._on_timer)

    def _on_timer(self):
        if self.current_step < len(self.sequence):
            duration, angular_vel = self.sequence[self.current_step]
            elapsed_time = self.get_clock().now().seconds_nanoseconds()[0] - self.start_time

            if elapsed_time < duration:
                twist = Twist()
                twist.angular.z = angular_vel
                self.publisher_.publish(twist)
            else:
                self.current_step += 1
                self.start_time = self.get_clock().now().seconds_nanoseconds()[0]
                self.get_logger().info(f"{self.robot} : rotation {self.current_step}/{len(self.sequence)} complété")
                return

        else:
            self.publisher_.publish(Twist())
            self.get_logger().info(f"{self.robot} : identification terminée")
            rclpy.shutdown()

def run_identification(robot: str = 'limo1'):
    rclpy.init()
    node = IdentificationNode(robot=robot)
    try:
        rclpy.spin(node)
    finally:
        node.destroy_node()
        rclpy.shutdown()


def main(args=None):
    # Mode CLI/launch: `ros2 run limo_main identification --ros-args -p robot:=limo2`
    rclpy.init(args=args)
    node = IdentificationNode()
    try:
        rclpy.spin(node)
    finally:
        node.destroy_node()
        rclpy.shutdown()


if __name__ == '__main__':
    main()