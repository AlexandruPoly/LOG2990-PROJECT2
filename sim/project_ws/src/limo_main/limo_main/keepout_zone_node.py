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
from geometry_msgs.msg import Pose
import numpy as np
import json
import sys


class KeepoutZoneNode(Node):
    def __init__(self):
        super().__init__('keepout_zone_node')
        
        # Récupérer le namespace du robot depuis les arguments ou param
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
        
        # QoS profile for Nav2 compatibility: TRANSIENT_LOCAL 
        # Nav2 s'attend à ce que les filter topics utilisent TRANSIENT_LOCAL
        transient_qos = QoSProfile(
            durability=QoSDurabilityPolicy.TRANSIENT_LOCAL,
            reliability=QoSReliabilityPolicy.RELIABLE,
            history=QoSHistoryPolicy.KEEP_LAST,
            depth=1
        )
        
        # Publisher pour la keepout zone costmap
        # Nav2 utilise le topic /keepout_filter_mask pour les zones interdites
        # IMPORTANT: Utiliser TRANSIENT_LOCAL pour compatibilité Nav2
        self.keepout_pub = self.create_publisher(
            OccupancyGrid,
            f'/{self.robot_id}/keepout_filter_mask',
            transient_qos
        )
        
        # Publisher pour costmap_filter_info (indique à Nav2 où trouver le mask)
        # IMPORTANT: Utiliser TRANSIENT_LOCAL pour que Nav2 reçoive le message
        self.filter_info_pub = self.create_publisher(
            CostmapFilterInfo,
            f'/{self.robot_id}/costmap_filter_info',
            transient_qos
        )
        
        # Stocker le geofence actuel
        self.geofence = None
        self.map_metadata = None
        
        # Subscriber pour obtenir les métadonnées de la carte
        self.map_sub = self.create_subscription(
            OccupancyGrid,
            f'/{self.robot_id}/map',
            self.map_callback,
            10
        )
        
        # Timer pour republier périodiquement le keepout mask (Nav2 needs updates)
        self.timer = self.create_timer(1.0, self.timer_callback)
        
        self.get_logger().info(f'Subscribed to /{self.robot_id}/geofence_cmd')
        self.get_logger().info(f'Publishing to /{self.robot_id}/keepout_filter_mask')
    
    def timer_callback(self):
        """Republier périodiquement le keepout zone"""
        if self.map_metadata is not None:
            # Republier le keepout zone actuel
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
        
        # Type 0 = Keepout filter (zones interdites)
        filter_info.type = 0
        
        # Référence au topic du mask
        filter_info.filter_mask_topic = f'/{self.robot_id}/keepout_filter_mask'
        
        # Base = 0 (valeur pour zone autorisée)
        # Multiplier = 1.0
        filter_info.base = 0.0
        filter_info.multiplier = 1.0
        
        self.filter_info_pub.publish(filter_info)
        self.get_logger().info(f'Published costmap_filter_info to Nav2')
    
    def map_callback(self, msg: OccupancyGrid):
        """Recevoir les métadonnées de la carte pour créer la keepout mask"""
        if self.map_metadata is None:
            self.map_metadata = msg.info
            self.get_logger().info(
                f'Received map metadata: {msg.info.width}x{msg.info.height}, '
                f'resolution={msg.info.resolution}, '
                f'origin=({msg.info.origin.position.x}, {msg.info.origin.position.y})'
            )
            
            # Publier les infos du filter pour Nav2
            self.publish_filter_info()
            
            # Si on a déjà un geofence, le republier avec les nouvelles métadonnées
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
                
                # Publier une carte vide (tout autorisé)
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
        
        # Publier le filter_info si ce n'est pas déjà fait
        self.publish_filter_info()
        
        self.get_logger().info(
            f'Received geofence command, publishing keepout zone'
        )
        
        # Publier la grille
        self.publish_keepout_zone_grid()
    
    def publish_keepout_zone_grid(self):
        """Publier la grille de keepout zone (peut être appelé périodiquement)"""
        if self.map_metadata is None or self.geofence is None:
            return
        
        # Créer une grille d'occupation
        width = self.map_metadata.width
        height = self.map_metadata.height
        resolution = self.map_metadata.resolution
        origin_x = self.map_metadata.origin.position.x
        origin_y = self.map_metadata.origin.position.y
        
        # NOUVELLE APPROCHE: Créer un MUR VIRTUEL aux bordures du geofence
        # Au lieu de bloquer tout sauf le geofence, on crée des murs aux limites
        # Cela permet l'exploration à l'intérieur tout en empêchant de sortir
        grid = np.zeros((height, width), dtype=np.int8)  # Tout libre par défaut
        
        # Convertir les coordonnées du geofence en pixels
        min_x = min(self.geofence['x1'], self.geofence['x2'])
        max_x = max(self.geofence['x1'], self.geofence['x2'])
        min_y = min(self.geofence['y1'], self.geofence['y2'])
        max_y = max(self.geofence['y1'], self.geofence['y2'])
        
        # Convertir en indices de grille
        min_grid_x = int((min_x - origin_x) / resolution)
        max_grid_x = int((max_x - origin_x) / resolution)
        min_grid_y = int((min_y - origin_y) / resolution)
        max_grid_y = int((max_y - origin_y) / resolution)
        
        # Clipper pour être dans les limites de la carte
        min_grid_x = max(0, min(min_grid_x, width - 1))
        max_grid_x = max(0, min(max_grid_x, width - 1))
        min_grid_y = max(0, min(min_grid_y, height - 1))
        max_grid_y = max(0, min(max_grid_y, height - 1))
        
        # Épaisseur du mur virtuel (en cellules de grille)
        wall_thickness = 3
        
        # Créer des murs virtuels aux 4 bordures du geofence
        # Murs gauche et droite (verticaux)
        for y in range(height):
            grid_y = height - 1 - y
            # Mur gauche (bloquer à gauche du min_x)
            for x in range(max(0, min_grid_x - wall_thickness), min_grid_x):
                if 0 <= grid_y < height and 0 <= x < width:
                    grid[grid_y, x] = 100
            # Mur droit (bloquer à droite du max_x)
            for x in range(max_grid_x + 1, min(width, max_grid_x + wall_thickness + 1)):
                if 0 <= grid_y < height and 0 <= x < width:
                    grid[grid_y, x] = 100
        
        # Murs haut et bas (horizontaux)
        for x in range(width):
            # Mur bas (bloquer en dessous du min_y)
            for y in range(max(0, min_grid_y - wall_thickness), min_grid_y):
                grid_y = height - 1 - y
                if 0 <= grid_y < height and 0 <= x < width:
                    grid[grid_y, x] = 100
            # Mur haut (bloquer au-dessus du max_y)
            for y in range(max_grid_y + 1, min(height, max_grid_y + wall_thickness + 1)):
                grid_y = height - 1 - y
                if 0 <= grid_y < height and 0 <= x < width:
                    grid[grid_y, x] = 100
        
        # Créer et publier le message OccupancyGrid
        msg = OccupancyGrid()
        msg.header.stamp = self.get_clock().now().to_msg()
        msg.header.frame_id = f'{self.robot_id}/map'
        msg.info = self.map_metadata
        msg.data = grid.flatten().tolist()
        
        self.keepout_pub.publish(msg)
    
    def publish_empty_keepout(self):
        """Publier une keepout zone vide (tout est autorisé) - appelé lors d'un clear"""
        if self.map_metadata is None:
            return
        
        self.get_logger().info('Clearing keepout zone')
        self.publish_empty_keepout_grid()
    
    def publish_empty_keepout_grid(self):
        """Publier une grille vide (peut être appelé périodiquement)"""
        if self.map_metadata is None:
            return
        
        width = self.map_metadata.width
        height = self.map_metadata.height
        
        # Tout à 0 = tout est libre
        grid = np.zeros((height, width), dtype=np.int8)
        
        msg = OccupancyGrid()
        msg.header.stamp = self.get_clock().now().to_msg()
        msg.header.frame_id = f'{self.robot_id}/map'
        msg.info = self.map_metadata
        msg.data = grid.flatten().tolist()
        
        self.keepout_pub.publish(msg)
        # self.get_logger().info('Empty keepout zone published (all areas allowed)')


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
