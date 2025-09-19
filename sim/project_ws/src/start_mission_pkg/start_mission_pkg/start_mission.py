#!/usr/bin/env python3
import rclpy
from rclpy.node import Node
from geometry_msgs.msg import Twist
from std_srvs.srv import Empty


class StartMissionNode(Node):
    def __init__(self):
        super().__init__('start_mission_node')

        # paramètre robot: limo1 ou limo2
        self.declare_parameter('robot', 'limo2')
        self.robot = self.get_parameter('robot').get_parameter_value().string_value

        # topic en fonction du robot choisi
        self.cmd_topic = f'/{self.robot}/cmd_vel'
        self.publisher_ = self.create_publisher(Twist, self.cmd_topic, 10)

        self.get_logger().info(f"Mission démarrée pour {self.robot} → publication sur {self.cmd_topic}")

        # par défaut en mouvement
        self.active = True
        self.timer = self.create_timer(0.5, self.start_robot)

        # service d’arrêt
        self.srv = self.create_service(Empty, f'/{self.robot}/stop_mission', self.stop_mission_callback)

    def start_robot(self):
        if self.active:
            msg = Twist()
            msg.angular.z = 4.0  # pas de rotation
            self.publisher_.publish(msg)
            self.get_logger().info(f'{self.robot} en mouvement')

    def stop_mission_callback(self, request, response):
        self.get_logger().info(f"Arrêt demandé pour {self.robot}")
        self.active = False
        self.stop()
        return response

    def stop(self):
        self.publisher_.publish(Twist())
        self.get_logger().info(f"{self.robot} arrêté")


def main(args=None):
    rclpy.init(args=args)
    node = StartMissionNode()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()


if __name__ == '__main__':
    main()