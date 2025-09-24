#!/usr/bin/env python3
import rclpy
from rclpy.node import Node
from std_srvs.srv import Empty

class StopMissionNode(Node):
    def __init__(self):
        super().__init__('stop_mission_node')
        self.get_logger().info('end mission...')

        service_name = f'/{self.robot}/stop_mission'
        self.client = self.create_client(Empty, service_name)

        if self.client.wait_for_service(timeout_sec=2.0):
            self.get_logger().info(f'Service {service_name} available, calling...')
            req = Empty.Request()
            self.future = self.client.call_async(req)
            self.future.add_done_callback(self.callback)
        else:
            self.get_logger().error(f'Service {service_name} not available')

    def callback(self, future):
        try:
            future.result()
            self.get_logger().info(f'Mission stopped successfully for {self.robot}')
        except Exception as e:
            self.get_logger().error(f'Error occurred while calling service: {e}')

def main(args=None):
    rclpy.init(args=args)
    node = StopMissionNode()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()
if __name__ == '__main__':
    main()
