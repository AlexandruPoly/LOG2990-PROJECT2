#!/usr/bin/env python3
import rclpy
from rclpy.node import Node
from std_srvs.srv import Empty

class StopMissionNode(Node):
    def __init__(self, robot: str = 'limo1'):
        super().__init__('stop_mission_node')
        self.get_logger().info('Fin de mission...')

        self.declare_parameter('robot', robot)
        self.robot = self.get_parameter('robot').get_parameter_value().string_value

        service_name = f'/{self.robot}/stop_mission'
        self.client = self.create_client(Empty, service_name)

        if self.client.wait_for_service(timeout_sec=2.0):
            self.get_logger().info(f'Service {service_name} disponible, appel en cours...')
            req = Empty.Request()
            self.future = self.client.call_async(req)
            self.future.add_done_callback(self.callback)
        else:
            self.get_logger().error(f'Service {service_name} non disponible')

    def callback(self, future):
        try:
            future.result()
            self.get_logger().info(f'Mission arretee avec succes pour {self.robot}')
        except Exception as e:
            self.get_logger().error(f'Erreur lors de l\'appel du service: {e}')

def run_stop_mission(robot: str = 'limo1'):
    rclpy.init()
    node = StopMissionNode(robot=robot)
    try:
        rclpy.spin(node)
    finally:
        node.destroy_node()
        rclpy.shutdown()

def main(args=None):
    # Mode CLI/launch: `ros2 run start_mission_pkg start_mission --ros-args -p robot:=limo2`
    rclpy.init(args=args)
    node = StopMissionNode()
    try:
        rclpy.spin(node)
    finally:
        node.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
