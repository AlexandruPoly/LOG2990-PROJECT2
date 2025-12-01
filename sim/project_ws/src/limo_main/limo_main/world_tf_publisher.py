#!/usr/bin/env python3
import rclpy
from rclpy.node import Node
from geometry_msgs.msg import TransformStamped
from tf2_ros import TransformBroadcaster


class WorldTFPublisher(Node):
    
    def __init__(self):
        super().__init__('world_tf_publisher')
        
        self.declare_parameter('limo1_y_offset', -1.0)
        self.declare_parameter('limo2_y_offset', 1.0)
        
        self.limo1_y = self.get_parameter('limo1_y_offset').value
        self.limo2_y = self.get_parameter('limo2_y_offset').value
        
        self.tf_broadcaster = TransformBroadcaster(self)
        self.timer = self.create_timer(0.1, self.publish_transforms)  # 10 Hz
        
        self.get_logger().info(f'WorldTFPublisher: limo1 y={self.limo1_y}, limo2 y={self.limo2_y}')
    
    def publish_transforms(self):
        now = self.get_clock().now().to_msg()
        
        # world -> limo1/map
        t1 = TransformStamped()
        t1.header.stamp = now
        t1.header.frame_id = 'world'
        t1.child_frame_id = 'limo1/map'
        t1.transform.translation.x = 0.0
        t1.transform.translation.y = self.limo1_y
        t1.transform.translation.z = 0.0
        t1.transform.rotation.w = 1.0
        
        # world -> limo2/map
        t2 = TransformStamped()
        t2.header.stamp = now
        t2.header.frame_id = 'world'
        t2.child_frame_id = 'limo2/map'
        t2.transform.translation.x = 0.0
        t2.transform.translation.y = self.limo2_y
        t2.transform.translation.z = 0.0
        t2.transform.rotation.w = 1.0
        
        self.tf_broadcaster.sendTransform([t1, t2])


def main(args=None):
    rclpy.init(args=args)
    node = WorldTFPublisher()
    try:
        rclpy.spin(node)
    except KeyboardInterrupt:
        pass
    finally:
        node.destroy_node()
        rclpy.shutdown()


if __name__ == '__main__':
    main()
