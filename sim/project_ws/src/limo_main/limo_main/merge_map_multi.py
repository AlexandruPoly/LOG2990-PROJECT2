# Authors: Abdulkadir Ture
# Github : abdulkadrtr
# modified by: Alexandre Levert

import rclpy
from rclpy.node import Node
from rclpy.qos import QoSProfile, ReliabilityPolicy, DurabilityPolicy, HistoryPolicy
from nav_msgs.msg import OccupancyGrid
from tf2_ros import Buffer, TransformListener
import numpy as np


def combine_cells(c_old: int, c_new: int) -> int:
    if c_old == -1:
        return c_new
    if c_new == -1:
        return c_old

    if c_old == 100 or c_new == 100:
        return 100
    
    if c_old == 0 or c_new == 0:
        return 0

    return max(c_old, c_new)


class MergeMapNode(Node):
    def __init__(self):
        super().__init__('merge_map_node')
        
        # TF buffer pour récupérer les transforms world -> limo*/map
        self.tf_buffer = Buffer()
        self.tf_listener = TransformListener(self.tf_buffer, self)
        
        # QoS compatible avec Cartographer et Zenoh bridge
        map_qos = QoSProfile(
            reliability=ReliabilityPolicy.BEST_EFFORT,
            durability=DurabilityPolicy.VOLATILE,
            history=HistoryPolicy.KEEP_LAST,
            depth=1
        )
        
        # QoS pour la publication
        pub_qos = QoSProfile(
            reliability=ReliabilityPolicy.RELIABLE,
            durability=DurabilityPolicy.TRANSIENT_LOCAL,
            history=HistoryPolicy.KEEP_LAST,
            depth=1
        )
        
        self.publisher = self.create_publisher(OccupancyGrid, '/world', pub_qos)
        
        self.subscription_map1 = self.create_subscription(
            OccupancyGrid, '/limo1/map', self.map1_callback, map_qos)
        self.subscription_map2 = self.create_subscription(
            OccupancyGrid, '/limo2/map', self.map2_callback, map_qos)
        
        self.map1 = None
        self.map2 = None
        
        self.get_logger().info('Merge map node started - using TF for alignment')

    def get_map_offset(self, robot_frame: str) -> tuple:
        """Get the offset from world to robot's map frame using TF."""
        try:
            transform = self.tf_buffer.lookup_transform('world', robot_frame, rclpy.time.Time())
            return (transform.transform.translation.x, transform.transform.translation.y)
        except Exception as e:
            self.get_logger().warn(f'TF lookup failed for {robot_frame}: {e}', throttle_duration_sec=5.0)
            return None

    def map1_callback(self, msg):
        self.get_logger().info('Received map from limo1', once=True)
        self.map1 = msg
        self.try_merge()
    
    def map2_callback(self, msg):
        self.get_logger().info('Received map from limo2', once=True)
        self.map2 = msg
        self.try_merge()
    
    def try_merge(self):
        if self.map1 is None or self.map2 is None:
            return
        
        # Get transforms from TF
        offset1 = self.get_map_offset('limo1/map')
        offset2 = self.get_map_offset('limo2/map')
        
        if offset1 is None or offset2 is None:
            self.get_logger().warn('Waiting for TF transforms...', throttle_duration_sec=5.0)
            return
        
        # Debug logging
        self.get_logger().info(
            f'TF: limo1=({offset1[0]:.2f}, {offset1[1]:.2f}), limo2=({offset2[0]:.2f}, {offset2[1]:.2f})',
            throttle_duration_sec=10.0
        )
        self.get_logger().info(
            f'Map1 origin: ({self.map1.info.origin.position.x:.2f}, {self.map1.info.origin.position.y:.2f})',
            throttle_duration_sec=10.0
        )
        self.get_logger().info(
            f'Map2 origin: ({self.map2.info.origin.position.x:.2f}, {self.map2.info.origin.position.y:.2f})',
            throttle_duration_sec=10.0
        )
        
        merged = self.merge_maps(self.map1, self.map2, offset1, offset2)
        self.publisher.publish(merged)

    def merge_maps(self, map1, map2, offset1: tuple, offset2: tuple):
        """Merge two maps.
        
        L'origine de chaque map locale est relative au frame limo*/map.
        Le TF donne world -> limo*/map.
        Donc l'origine dans world = TF_offset + origine_locale
        """
        map1_origin_x = offset1[0] + map1.info.origin.position.x
        map1_origin_y = offset1[1] + map1.info.origin.position.y

        map2_origin_x = offset2[0] + map2.info.origin.position.x
        map2_origin_y = offset2[1] + map2.info.origin.position.y
        
        self.get_logger().info(
            f'World origins: map1=({map1_origin_x:.2f}, {map1_origin_y:.2f}), '
            f'map2=({map2_origin_x:.2f}, {map2_origin_y:.2f})',
            throttle_duration_sec=10.0
        )

        merged_map = OccupancyGrid()
        merged_map.header.stamp = self.get_clock().now().to_msg()
        merged_map.header.frame_id = 'world'

        min_x = min(map1_origin_x, map2_origin_x)
        min_y = min(map1_origin_y, map2_origin_y)
        max_x = max(
            map1_origin_x + map1.info.width * map1.info.resolution,
            map2_origin_x + map2.info.width * map2.info.resolution
        )
        max_y = max(
            map1_origin_y + map1.info.height * map1.info.resolution,
            map2_origin_y + map2.info.height * map2.info.resolution
        )

        res = min(map1.info.resolution, map2.info.resolution)
        merged_map.info.resolution = res
        merged_map.info.width = int(np.ceil((max_x - min_x) / res))
        merged_map.info.height = int(np.ceil((max_y - min_y) / res))

        merged_map.info.origin.position.x = min_x
        merged_map.info.origin.position.y = min_y
        merged_map.info.origin.position.z = 0.0
        merged_map.info.origin.orientation.w = 1.0

        W = merged_map.info.width
        H = merged_map.info.height
        merged_data = [-1] * (W * H)

        # Merge map1
        for y in range(map1.info.height):
            for x in range(map1.info.width):
                i = x + y * map1.info.width
                wx = map1_origin_x + x * map1.info.resolution
                wy = map1_origin_y + y * map1.info.resolution
                mx = int(np.floor((wx - min_x) / res))
                my = int(np.floor((wy - min_y) / res))
                if 0 <= mx < W and 0 <= my < H:
                    mi = mx + my * W
                    merged_data[mi] = combine_cells(merged_data[mi], map1.data[i])

        # Merge map2
        for y in range(map2.info.height):
            for x in range(map2.info.width):
                i = x + y * map2.info.width
                wx = map2_origin_x + x * map2.info.resolution
                wy = map2_origin_y + y * map2.info.resolution
                mx = int(np.floor((wx - min_x) / res))
                my = int(np.floor((wy - min_y) / res))
                if 0 <= mx < W and 0 <= my < H:
                    mi = mx + my * W
                    merged_data[mi] = combine_cells(merged_data[mi], map2.data[i])

        merged_map.data = merged_data
        return merged_map


def main(args=None):
    rclpy.init(args=args)
    node = MergeMapNode()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()


if __name__ == '__main__':
    main()
