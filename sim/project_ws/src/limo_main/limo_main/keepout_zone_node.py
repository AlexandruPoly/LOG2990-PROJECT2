#!/usr/bin/env python3
"""
Node pour publier une keepout zone (zone interdite) à Nav2.
Écoute les commandes de geofence depuis le serveur et publie
une costmap avec les zones interdites.
"""

import rclpy
from rclpy.node import Node
from rclpy.qos import QoSProfile, QoSDurabilityPolicy, QoSReliabilityPolicy, QoSHistoryPolicy
from std_msgs.msg import String
from nav_msgs.msg import OccupancyGrid
from nav2_msgs.msg import CostmapFilterInfo
import numpy as np
import json


class KeepoutZoneNode(Node):
    def __init__(self):
        super().__init__('keepout_zone_node')
        
        self.namespace = self.get_namespace()
        self.robot_id = self.namespace.strip('/') if self.namespace != '/' else 'limo1'
        
        self.get_logger().info(f'Keepout Zone Node starting for {self.robot_id}')
        
        # Subscriber pour recevoir les commandes de geofence
        self.geofence_sub = self.create_subscription(
            String,
            f'/{self.robot_id}/geofence_cmd',
            self.geofence_callback,
            10
        )
        
        transient_qos = QoSProfile(
            durability=QoSDurabilityPolicy.TRANSIENT_LOCAL,
            reliability=QoSReliabilityPolicy.RELIABLE,
            history=QoSHistoryPolicy.KEEP_LAST,
            depth=1
        )
        
        self.keepout_pub = self.create_publisher(
            OccupancyGrid,
            f'/{self.robot_id}/keepout_filter_mask',
            transient_qos
        )
        
        self.filter_info_pub = self.create_publisher(
            CostmapFilterInfo,
            f'/{self.robot_id}/costmap_filter_info',
            transient_qos
        )
        
        self.geofence = None
        self.map_metadata = None
        
        self.map_sub = self.create_subscription(
            OccupancyGrid,
            f'/{self.robot_id}/map',
            self.map_callback,
            10
        )
        
        self.timer = self.create_timer(1.0, self.timer_callback)
        
        self.get_logger().info(f'Subscribed to /{self.robot_id}/geofence_cmd')
        self.get_logger().info(f'Publishing to /{self.robot_id}/keepout_filter_mask')
    
    def timer_callback(self):
        """Republier périodiquement le keepout zone"""
        if self.map_metadata is not None:
            if self.geofence is not None:
                self.publish_keepout_zone_grid()
            else:
                self.publish_empty_keepout_grid()
        
    def publish_filter_info(self):
        """Publier les informations du filter pour Nav2"""
        if self.map_metadata is None:
            return
        
        filter_info = CostmapFilterInfo()
        filter_info.header.stamp = self.get_clock().now().to_msg()
        filter_info.header.frame_id = f'{self.robot_id}/map'
        
        filter_info.type = 0
        
        filter_info.filter_mask_topic = f'/{self.robot_id}/keepout_filter_mask'
        
        filter_info.base = 0.0
        filter_info.multiplier = 1.0
        
        self.filter_info_pub.publish(filter_info)
        self.get_logger().info('Published costmap_filter_info to Nav2')
    
    def map_callback(self, msg: OccupancyGrid):
        """Recevoir les métadonnées de la carte pour créer la keepout mask"""
        if self.map_metadata is None:
            self.map_metadata = msg.info
            self.get_logger().info(
                f'Received map metadata: {msg.info.width}x{msg.info.height}, '
                f'resolution={msg.info.resolution}, '
                f'origin=({msg.info.origin.position.x}, {msg.info.origin.position.y})'
            )
            
            self.publish_filter_info()
            
            if self.geofence is not None:
                self.publish_keepout_zone()
    
    def geofence_callback(self, msg: String):
        """Recevoir la commande de geofence depuis le serveur"""
        try:
            data = json.loads(msg.data)
            command = data.get('command')
            
            if command == 'set':
                # Définir une nouvelle zone de geofence
                self.geofence = {
                    'x1': data.get('x1'),
                    'y1': data.get('y1'),
                    'x2': data.get('x2'),
                    'y2': data.get('y2')
                }
                self.get_logger().info(
                    f'Received geofence: ({self.geofence["x1"]:.2f}, {self.geofence["y1"]:.2f}) '
                    f'to ({self.geofence["x2"]:.2f}, {self.geofence["y2"]:.2f})'
                )
                
                # Publier la keepout zone
                if self.map_metadata is not None:
                    self.publish_keepout_zone()
                else:
                    self.get_logger().warn('Waiting for map metadata before publishing keepout zone')
                    
            elif command == 'clear':
                # Effacer le geofence
                self.geofence = None
                self.get_logger().info('Geofence cleared')
                
                if self.map_metadata is not None:
                    self.publish_empty_keepout()
                    
        except json.JSONDecodeError as e:
            self.get_logger().error(f'Failed to parse geofence command: {e}')
        except Exception as e:
            self.get_logger().error(f'Error in geofence callback: {e}')
    
    def publish_keepout_zone(self):
        """Publier la keepout zone costmap (appelé lors de la réception d'une commande)"""
        if self.map_metadata is None or self.geofence is None:
            return
        
        self.publish_filter_info()
        
        self.get_logger().info(
            'Received geofence command, publishing keepout zone'
        )
        
        self.publish_keepout_zone_grid()
    
    def publish_keepout_zone_grid(self):
        """Publier la grille de keepout zone (peut être appelé périodiquement)"""
        if self.map_metadata is None or self.geofence is None:
            return
        
        width = self.map_metadata.width
        height = self.map_metadata.height
        resolution = self.map_metadata.resolution
        origin_x = self.map_metadata.origin.position.x
        origin_y = self.map_metadata.origin.position.y
        
        grid = np.zeros((height, width), dtype=np.int8)
        
        # Convertir les coordonnées du geofence en pixels
        min_x = min(self.geofence['x1'], self.geofence['x2'])
        max_x = max(self.geofence['x1'], self.geofence['x2'])
        min_y = min(self.geofence['y1'], self.geofence['y2'])
        max_y = max(self.geofence['y1'], self.geofence['y2'])
        
        min_grid_x = int((min_x - origin_x) / resolution)
        max_grid_x = int((max_x - origin_x) / resolution)
        min_grid_y = int((min_y - origin_y) / resolution)
        max_grid_y = int((max_y - origin_y) / resolution)
        
        min_grid_x = max(0, min(min_grid_x, width - 1))
        max_grid_x = max(0, min(max_grid_x, width - 1))
        min_grid_y = max(0, min(min_grid_y, height - 1))
        max_grid_y = max(0, min(max_grid_y, height - 1))
        
        wall_thickness = 3
        
        for y in range(height):
            grid_y = height - 1 - y
            for x in range(max(0, min_grid_x - wall_thickness), min_grid_x):
                if 0 <= grid_y < height and 0 <= x < width:
                    grid[grid_y, x] = 100
            for x in range(max_grid_x + 1, min(width, max_grid_x + wall_thickness + 1)):
                if 0 <= grid_y < height and 0 <= x < width:
                    grid[grid_y, x] = 100
        
        for x in range(width):
            for y in range(max(0, min_grid_y - wall_thickness), min_grid_y):
                grid_y = height - 1 - y
                if 0 <= grid_y < height and 0 <= x < width:
                    grid[grid_y, x] = 100
            for y in range(max_grid_y + 1, min(height, max_grid_y + wall_thickness + 1)):
                grid_y = height - 1 - y
                if 0 <= grid_y < height and 0 <= x < width:
                    grid[grid_y, x] = 100
        
        msg = OccupancyGrid()
        msg.header.stamp = self.get_clock().now().to_msg()
        msg.header.frame_id = f'{self.robot_id}/map'
        msg.info = self.map_metadata
        msg.data = grid.flatten().tolist()
        
        self.keepout_pub.publish(msg)
    
    def publish_empty_keepout(self):
        if self.map_metadata is None:
            return
        
        self.get_logger().info('Clearing keepout zone')
        self.publish_empty_keepout_grid()
    
    def publish_empty_keepout_grid(self):
        if self.map_metadata is None:
            return
        
        width = self.map_metadata.width
        height = self.map_metadata.height
        
        grid = np.zeros((height, width), dtype=np.int8)
        
        msg = OccupancyGrid()
        msg.header.stamp = self.get_clock().now().to_msg()
        msg.header.frame_id = f'{self.robot_id}/map'
        msg.info = self.map_metadata
        msg.data = grid.flatten().tolist()
        
        self.keepout_pub.publish(msg)


def main(args=None):
    rclpy.init(args=args)
    node = KeepoutZoneNode()
    
    try:
        rclpy.spin(node)
    except KeyboardInterrupt:
        pass
    finally:
        node.destroy_node()
        rclpy.shutdown()


if __name__ == '__main__':
    main()
