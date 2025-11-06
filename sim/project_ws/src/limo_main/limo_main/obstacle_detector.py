import rclpy
from rclpy.node import Node
from sensor_msgs.msg import LaserScan

class ObstacleDetector(Node):
    def __init__(self):
        super().__init__('obstacle_detector')

        namespace = 'limo1'

        self.subscription = self.create_subscription(
            LaserScan,
            '/limo1/scan',
            self.scan_callback,
            10
        )

        self.get_logger().info('Obstacle Detector started.')
        
    def scan_callback(self, msg: LaserScan):
        front_ranges = msg.ranges[len(msg.ranges)//4 : 3*len(msg.ranges)//4]
        
        min_distance = min(front_ranges)
        
        if min_distance < 0.5:
            self.get_logger().warn(f'Obstacle detected at {min_distance:.2f}m!')
        else:
            self.get_logger().info(f'Clear ahead: {min_distance:.2f}m')

def main():
    rclpy.init()
    node = ObstacleDetector()
    rclpy.spin(node)
    rclpy.shutdown()

if __name__ == '__main__':
    main()