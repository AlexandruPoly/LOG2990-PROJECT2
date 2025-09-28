#!/usr/bin/env python3
import rclpy
from rclpy.node import Node
from geometry_msgs.msg import Twist
from std_srvs.srv import Empty


class StartMissionNode(Node):
    def __init__(self, robot: str = 'limo1'):
        super().__init__('start_mission_node')

        # paramètre robot (override si fourni par ros2 launch/run)
        self.declare_parameter('robot', robot)
        self.robot = self.get_parameter('robot').get_parameter_value().string_value

        # publisher vers le bon topic
        self.cmd_topic = f'/{self.robot}/cmd_vel'
        self.publisher_ = self.create_publisher(Twist, self.cmd_topic, 10)

        # service d’arrêt
        self.srv = self.create_service(Empty, f'/{self.robot}/stop_mission', self.stop_mission_callback)

        self.get_logger().info(f"Mission démarrée pour {self.robot} → publication sur {self.cmd_topic}")

        self.active = True
        self.timer = self.create_timer(0.5, self._on_timer)

    def _on_timer(self):
        if not self.active:
            return
        msg = Twist()
        msg.angular.z = 4.0  # rotation simple par défaut
        self.publisher_.publish(msg)
        self.get_logger().info(f"{self.robot} en mouvement")

    def stop_mission_callback(self, request, response):
        self.get_logger().info(f"Arrêt demandé pour {self.robot}")
        self.active = False
        self._stop_now()
        return response

    def _stop_now(self):
        self.publisher_.publish(Twist())
        self.get_logger().info(f"{self.robot} arrêté")


def run_start_mission(robot: str = 'limo1'):
    """
    Appel direct depuis du code Python:
        from start_mission.start_mission import run_start_mission
        run_start_mission(robot='limo2')
    """
    rclpy.init()
    node = StartMissionNode(robot=robot)
    try:
        rclpy.spin(node)
    finally:
        node.destroy_node()
        rclpy.shutdown()


def main(args=None):
    # Mode CLI/launch: `ros2 run start_mission_pkg start_mission --ros-args -p robot:=limo2`
    rclpy.init(args=args)
    node = StartMissionNode()
    try:
        rclpy.spin(node)
    finally:
        node.destroy_node()
        rclpy.shutdown()


if __name__ == '__main__':
    main()