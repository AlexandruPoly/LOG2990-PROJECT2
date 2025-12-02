#!/usr/bin/env python3
"""
Node pour surveiller que les robots restent dans le geofence.
Si un robot sort, il est automatiquement ramené au centre du geofence.
"""

import math
import json
import rclpy
from rclpy.node import Node
from rclpy.action import ActionClient

from std_msgs.msg import String
from nav2_msgs.action import NavigateToPose
from action_msgs.msg import GoalStatus
from tf2_ros import Buffer, TransformListener


class GeofenceMonitorNode(Node):
    def __init__(self):
        super().__init__('geofence_monitor_node')
        
        # Récupérer le namespace du robot
        self.namespace = self.get_namespace()
        self.robot_id = self.namespace.strip('/') if self.namespace != '/' else 'limo1'
        
        self.get_logger().info(f'Geofence Monitor Node starting for {self.robot_id}')
        
        # Subscriber pour recevoir les commandes de geofence
        self.geofence_sub = self.create_subscription(
            String,
            f'/{self.robot_id}/geofence_cmd',
            self.geofence_callback,
            10
        )
        
        # TF pour obtenir la position du robot
        self.tf_buffer = Buffer()
        self.tf_listener = TransformListener(self.tf_buffer, self)
        
        # Nav2 Action Client
        self.nav_client = ActionClient(
            self, 
            NavigateToPose, 
            f'/{self.robot_id}/navigate_to_pose'
        )
        
        # État
        self.geofence = None
        self.robot_position = None
        self.is_outside = False
        self.returning_home = False
        
        # Timer pour vérifier périodiquement (2 Hz)
        self.timer = self.create_timer(0.5, self.check_position)
        
        self.get_logger().info(f'Monitoring {self.robot_id} for geofence violations')
    
    def geofence_callback(self, msg: String):
        """Recevoir la commande de geofence"""
        try:
            data = json.loads(msg.data)
            command = data.get('command')
            
            if command == 'set':
                self.geofence = {
                    'x1': data.get('x1'),
                    'y1': data.get('y1'),
                    'x2': data.get('x2'),
                    'y2': data.get('y2')
                }
                self.is_outside = False
                self.returning_home = False
                self.get_logger().info(
                    f'Geofence activated: ({self.geofence["x1"]:.2f}, {self.geofence["y1"]:.2f}) '
                    f'to ({self.geofence["x2"]:.2f}, {self.geofence["y2"]:.2f})'
                )
                
                # Vérifier immédiatement si le robot est déjà hors de la zone
                # Mais seulement si Nav2 est prêt (timeout court pour éviter blocage)
                try:
                    if self.nav_client.wait_for_server(timeout_sec=0.5):
                        self.check_position()
                    else:
                        self.get_logger().info('Nav2 not ready, will check on next timer cycle')
                except Exception as e:
                    self.get_logger().debug(f'Nav2 check failed: {e}')
                
            elif command == 'clear':
                self.geofence = None
                self.is_outside = False
                self.returning_home = False
                self.get_logger().info('Geofence cleared')
                
        except json.JSONDecodeError as e:
            self.get_logger().error(f'Failed to parse geofence command: {e}')
    
    def check_position(self):
        """Vérifier si le robot est dans le geofence"""
        if self.geofence is None:
            # Pas de log pour éviter spam
            return
        
        self.get_logger().info('Checking position...', throttle_duration_sec=5.0)
        
        # Récupérer la position via TF (utiliser le dernier TF disponible)
        try:
            # Utiliser Time(0) pour obtenir le dernier TF disponible
            # Note: Le frame est base_footprint, pas base_link
            # Utiliser le frame global 'map' comme source pour la position afin
            # d'écouter l'arbre TF global plutôt que le frame namespaced (ex: limo1/map)
            tf = self.tf_buffer.lookup_transform(
                'map',
                f'{self.robot_id}/base_footprint',
                rclpy.time.Time()
            )
            self.get_logger().info(f'Got TF: map -> {self.robot_id}/base_footprint', throttle_duration_sec=10.0)
        except Exception as e:
            self.get_logger().warn(f'TF lookup failed for {self.robot_id}: {e}', throttle_duration_sec=10.0)
            return
        
        x = tf.transform.translation.x
        y = tf.transform.translation.y
        
        # Calculer les limites du geofence
        min_x = min(self.geofence['x1'], self.geofence['x2'])
        max_x = max(self.geofence['x1'], self.geofence['x2'])
        min_y = min(self.geofence['y1'], self.geofence['y2'])
        max_y = max(self.geofence['y1'], self.geofence['y2'])
        
        # Debug: Log position every 5 seconds
        self.get_logger().info(
            f'Position: ({x:.2f}, {y:.2f}) | '
            f'Geofence: x[{min_x:.2f}, {max_x:.2f}] y[{min_y:.2f}, {max_y:.2f}]',
            throttle_duration_sec=5.0
        )
        
        # Vérifier si le robot est en dehors
        was_outside = self.is_outside
        self.is_outside = (x < min_x or x > max_x or y < min_y or y > max_y)
        
        if self.is_outside:
            if not was_outside:
                # Vient de sortir
                self.get_logger().warn(
                    f'Robot LEFT geofence at x={x:.2f}, y={y:.2f} '
                    f'(bounds: [{min_x:.2f}, {max_x:.2f}] x [{min_y:.2f}, {max_y:.2f}])'
                )
            
            # Envoyer le goal de retour si pas déjà en train de rentrer
            if not self.returning_home:
                # Ramener le robot au point le plus proche à l'intérieur du geofence
                target_x = max(min_x + 0.3, min(x, max_x - 0.3))  # +/- 0.3m de marge
                target_y = max(min_y + 0.3, min(y, max_y - 0.3))
                
                # Si le robot est vraiment loin, viser le centre
                if abs(x - target_x) > 2.0 or abs(y - target_y) > 2.0:
                    target_x = (min_x + max_x) / 2.0
                    target_y = (min_y + max_y) / 2.0
                
                self.send_return_goal(target_x, target_y)
                
        elif was_outside and not self.is_outside:
            # Vient de rentrer
            self.get_logger().info(f'Robot back inside geofence at x={x:.2f}, y={y:.2f}')
    
    def send_return_goal(self, x: float, y: float):
        """Envoyer un goal Nav2 pour ramener le robot"""
        if not self.nav_client.wait_for_server(timeout_sec=1.0):
            self.get_logger().error('Nav2 navigate_to_pose action server not available')
            return
        
        goal_msg = NavigateToPose.Goal()
        goal_msg.pose.header.frame_id = f'{self.robot_id}/map'
        goal_msg.pose.header.stamp = self.get_clock().now().to_msg()
        goal_msg.pose.pose.position.x = x
        goal_msg.pose.pose.position.y = y
        goal_msg.pose.pose.position.z = 0.0
        goal_msg.pose.pose.orientation.w = 1.0  # Pas de rotation
        
        self.get_logger().info(
            f'Sending return-to-geofence goal: x={x:.2f}, y={y:.2f}'
        )
        
        self.returning_home = True
        future = self.nav_client.send_goal_async(goal_msg)
        future.add_done_callback(self.goal_response_callback)
    
    def goal_response_callback(self, future):
        """Callback quand Nav2 accepte/rejette le goal"""
        goal_handle = future.result()
        if not goal_handle.accepted:
            self.get_logger().error('Return-to-geofence goal was REJECTED')
            self.returning_home = False
            return
        
        self.get_logger().info('Return-to-geofence goal ACCEPTED')
        result_future = goal_handle.get_result_async()
        result_future.add_done_callback(self.goal_result_callback)
    
    def goal_result_callback(self, future):
        """Callback quand le goal est terminé"""
        status = future.result().status
        if status == GoalStatus.STATUS_SUCCEEDED:
            self.get_logger().info('Robot successfully returned inside geofence')
        elif status == GoalStatus.STATUS_CANCELED:
            self.get_logger().warn('Return-to-geofence goal was CANCELED')
        elif status == GoalStatus.STATUS_ABORTED:
            self.get_logger().error('Return-to-geofence goal was ABORTED')
        else:
            self.get_logger().warn(f'Return-to-geofence goal finished with status {status}')
        
        self.returning_home = False


def main(args=None):
    rclpy.init(args=args)
    node = GeofenceMonitorNode()
    
    try:
        rclpy.spin(node)
    except KeyboardInterrupt:
        pass
    finally:
        node.destroy_node()
        rclpy.shutdown()


if __name__ == '__main__':
    main()
