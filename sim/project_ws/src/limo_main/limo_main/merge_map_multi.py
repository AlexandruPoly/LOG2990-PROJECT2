# Authors: Abdulkadir Ture
# Github : abdulkadrtr
# modified by: Alexandre Levert

import rclpy
from rclpy.node import Node
from nav_msgs.msg import OccupancyGrid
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


def merge_maps(map1, map2):
    # --- Offsets fixes pour les deux robots ---
    map1_y_offset = -1.0  # limo1 à y = -1
    map2_y_offset = +1.0  # limo2 à y = +1

    map1_origin_x = map1.info.origin.position.x
    map1_origin_y = map1.info.origin.position.y + map1_y_offset

    map2_origin_x = map2.info.origin.position.x
    map2_origin_y = map2.info.origin.position.y + map2_y_offset

    merged_map = OccupancyGrid()
    merged_map.header = map1.header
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
    merged_map.info.width  = int(np.ceil((max_x - min_x) / res))
    merged_map.info.height = int(np.ceil((max_y - min_y) / res))

    merged_map.info.origin.position.x = min_x
    merged_map.info.origin.position.y = min_y
    merged_map.info.origin.position.z = 0.0
    merged_map.info.origin.orientation.w = 1.0

    W = merged_map.info.width
    H = merged_map.info.height
    merged_map.data = [-1] * (W * H)

    # ---------- MAP1 ----------
    for y in range(map1.info.height):
        for x in range(map1.info.width):
            i = x + y * map1.info.width

            wx = map1_origin_x + x * map1.info.resolution
            wy = map1_origin_y + y * map1.info.resolution

            mx = int(np.floor((wx - min_x) / res))
            my = int(np.floor((wy - min_y) / res))

            if 0 <= mx < W and 0 <= my < H:
                mi = mx + my * W
                merged_map.data[mi] = combine_cells(merged_map.data[mi], map1.data[i])

    # ---------- MAP2 ----------
    for y in range(map2.info.height):
        for x in range(map2.info.width):
            i = x + y * map2.info.width

            wx = map2_origin_x + x * map2.info.resolution
            wy = map2_origin_y + y * map2.info.resolution

            mx = int(np.floor((wx - min_x) / res))
            my = int(np.floor((wy - min_y) / res))

            if 0 <= mx < W and 0 <= my < H:
                mi = mx + my * W
                merged_map.data[mi] = combine_cells(merged_map.data[mi], map2.data[i])

    return merged_map

class MergeMapNode(Node):
    def __init__(self):
        super().__init__('merge_map_node')
        self.publisher = self.create_publisher(OccupancyGrid, '/world', 10)
        self.subscription = self.create_subscription(OccupancyGrid, '/limo1/map', self.map1_callback, 10)
        self.subscription = self.create_subscription(OccupancyGrid, '/limo2/map', self.map2_callback, 10)
        self.map1 = None
        self.map2 = None

    def map1_callback(self, msg):
        self.map1 = msg
        if self.map2 is not None:
            msg = merge_maps(self.map1, self.map2)
            self.publisher.publish(msg)
    
    def map2_callback(self, msg):
        self.map2 = msg
        if self.map1 is not None:
            msg = merge_maps(self.map1, self.map2)
            self.publisher.publish(msg)

def main(args=None):
    rclpy.init(args=args)
    merge_map_node = MergeMapNode()
    rclpy.spin(merge_map_node)
    merge_map_node.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()