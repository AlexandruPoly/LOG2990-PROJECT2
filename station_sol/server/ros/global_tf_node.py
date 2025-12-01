import rclpy
from rclpy.node import Node
from geometry_msgs.msg import TransformStamped
from tf2_ros.static_transform_broadcaster import StaticTransformBroadcaster

class GlobalMapTFNode(Node):
    def __init__(self):
        super().__init__('global_map_tf_node')
        self.broadcaster = StaticTransformBroadcaster(self)

        # On envoie les TF statiques une fois au démarrage
        self.publish_static_transforms()

    def publish_static_transforms(self):
        t1 = TransformStamped()
        t1.header.stamp = self.get_clock().now().to_msg()
        t1.header.frame_id = 'world'
        t1.child_frame_id = 'limo1/map'
        t1.transform.translation.x = 0.0
        t1.transform.translation.y = -1.0   # limo1 à y = -1
        t1.transform.translation.z = 0.0
        t1.transform.rotation.x = 0.0
        t1.transform.rotation.y = 0.0
        t1.transform.rotation.z = 0.0
        t1.transform.rotation.w = 1.0

        t2 = TransformStamped()
        t2.header.stamp = self.get_clock().now().to_msg()
        t2.header.frame_id = 'world'
        t2.child_frame_id = 'limo2/map'
        t2.transform.translation.x = 0.0
        t2.transform.translation.y = 1.0   # limo2 à y = +1
        t2.transform.translation.z = 0.0
        t2.transform.rotation.x = 0.0
        t2.transform.rotation.y = 0.0
        t2.transform.rotation.z = 0.0
        t2.transform.rotation.w = 1.0

        self.broadcaster.sendTransform([t1, t2])
        self.get_logger().info('Published static TFs: world -> limo1/map, world -> limo2/map')