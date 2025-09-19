#!/usr/bin/env python3
import rclpy
from rclpy.node import Node
from geometry_msgs.msg import Twist
from std_srvs.srv import Empty

class StopMissionNode(Node):
    def __init__(self):
        super().__init__('stop_mission_node')
        self.publisher_ = self.create_publisher(Twist, 'cmd_vel', 10)
        self.get_logger().info('Fin de mission...')

        self.client = self.create_client(Empty, 'stop_mission')
        if self.client.wait_for_service(timeout_sec=1.0):
            self.get_logger().info('Service stop_mission disponible, appel en cours...')
            req = Empty.Request()
            self.client.call_async(req)
            self.get_logger().info('Arret du robot')

def main(args=None):
    rclpy.init(args=args)
    node = StopMissionNode()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
