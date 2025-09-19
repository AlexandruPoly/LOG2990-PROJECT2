#!/usr/bin/env python3
import rclpy
from rclpy.node import Node
from std_srvs.srv import Empty

class StopMissionNode(Node):
    def __init__(self):
        super().__init__('stop_mission_node')
        self.get_logger().info('Fin de mission...')

        self.client = self.create_client(Empty, 'stop_mission')
        if self.client.wait_for_service(timeout_sec=1.0):
            self.get_logger().info('Service stop_mission disponible, appel en cours...')
            req = Empty.Request()
            self.future = self.client.call_async(req)
            self.future.add_done_callback(self.callback)
        else:
            self.get_logger().error('Service stop_mission non disponible')

    def callback(self, future):
        try:
            future.result()
            self.get_logger().info(f'Mission arretee avec succes')
        except Exception as e:
            self.get_logger().error(f'Erreur lors de l\'appel du service: {e}')

def main(args=None):
    rclpy.init(args=args)
    node = StopMissionNode()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
