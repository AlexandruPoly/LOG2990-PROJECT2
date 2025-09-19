-#!/usr/bin/env python3
import rclpy
from rclpy.node import Node
from geometry_msgs.msg import Twist
from std_srvs.srv import Empty

class StartMissionNode(Node):
    def __init__(self):
        super().__init__('start_mission_node')
        self.publisher_ = self.create_publisher(Twist, 'cmd_vel', 10)
        self.get_logger().info('Debut de mission...')
        self.active = True
        self.timer = self.create_timer(0.5, self.start_robot)

        self.srv = self.create_service(Empty, 'stop_mission', self.stop_mission_callback)
    
    def start_robot(self):
        if self.active:
            start_cmd = Twist()
            
            start_cmd.linear.x = 0.0
            start_cmd.angular.z = 1.0
            
            self.publisher_.publish(start_cmd)
            self.get_logger().info('Robot en mouvement')
    
    def stop_mission_callback(self, request, response):
        self.get_logger().info('Service d’arret de la mission appele')
        self.active = False
        self.stop()
        return response

    def stop(self):
        stop_cmd = Twist()
        self.publisher_.publish(stop_cmd)
        self.get_logger().info('Mouvements interrompus')


def main(args=None):
    rclpy.init(args=args)
    node = StartMissionNode()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()