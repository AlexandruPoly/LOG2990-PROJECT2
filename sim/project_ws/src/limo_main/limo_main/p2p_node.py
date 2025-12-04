#!/usr/bin/env python3
import json
import math
from typing import Optional

import rclpy
from rclpy.node import Node
from rclpy.action import ActionClient
from std_msgs.msg import String
from geometry_msgs.msg import PoseStamped, Twist
from nav2_msgs.action import NavigateToPose
from tf2_ros import Buffer, TransformListener, LookupException, ConnectivityException, ExtrapolationException
from action_msgs.msg import GoalStatus


class P2PNode(Node):
    
    WORLD_FRAME = 'world'
    
    def __init__(self):
        super().__init__('p2p_node')
        
        self.robot_id = self.get_namespace().strip('/') or 'default'
        
        self.tf_buffer = Buffer()
        self.tf_listener = TransformListener(self.tf_buffer, self)
        
        self.p2p_sub = self.create_subscription(String, 'go_to_robot', self.p2p_callback, 10)
        self.done_pub = self.create_publisher(String, 'done', 10)
        self.nav_client = ActionClient(self, NavigateToPose, 'navigate_to_pose')

        # Publisher pour arrêter le robot manuellement
        self.cmd_vel_pub = self.create_publisher(Twist, 'cmd_vel', 10)
        
        self.target_robot = None
        self.is_navigating = False
        self.goal_handle = None

        # Goal courant (en WORLD_FRAME)
        self.goal_x: Optional[float] = None
        self.goal_y: Optional[float] = None
        self.goal_yaw: Optional[float] = None

        # Seuil de proximité pour considérer le goal atteint
        self.proximity_threshold = 0.50  # 30 cm

        # Timer pour vérifier en continu si on est assez proche du goal
        self.proximity_timer = self.create_timer(1.0, self._proximity_check_cb)  # 10 Hz
        
        self.get_logger().info(f'P2PNode initialized for {self.robot_id}')
    
    def p2p_callback(self, msg: String):
        try:
            data = json.loads(msg.data)
            target_robot = data.get('target_robot')
            offset_x = data.get('offset_x', -0.5)
            offset_y = data.get('offset_y', 0.0)
            
            if not target_robot or target_robot == self.robot_id:
                return
            
            if self.is_navigating:
                self._cancel_navigation()
            
            self.target_robot = target_robot
            self.get_logger().info(f'P2P: {self.robot_id} -> {target_robot}')
            self._navigate_to_robot(target_robot, offset_x, offset_y)
            
        except Exception as e:
            self.get_logger().error(f'P2P callback error: {e}')
    
    def _get_robot_position(self, robot_id: str) -> Optional[tuple]:
        target_frame = f'{robot_id}/base_footprint'
        
        try:
            transform = self.tf_buffer.lookup_transform(
                self.WORLD_FRAME, target_frame,
                rclpy.time.Time(),
                timeout=rclpy.duration.Duration(seconds=2.0)
            )
            
            x = transform.transform.translation.x
            y = transform.transform.translation.y
            
            q = transform.transform.rotation
            yaw = math.atan2(
                2.0 * (q.w * q.z + q.x * q.y),
                1.0 - 2.0 * (q.y * q.y + q.z * q.z)
            )
            
            return (x, y, yaw)
            
        except (LookupException, ConnectivityException, ExtrapolationException) as e:
            self.get_logger().error(f'TF error: {e}')
            return None
    
    def _navigate_to_robot(self, target_robot: str, offset_x: float, offset_y: float):
        position = self._get_robot_position(target_robot)
        
        if position is None:
            self._finish_navigation(success=False, reason='transform_unavailable')
            return
        
        target_x, target_y, target_yaw = position
        
        goal_x = (target_x + offset_x * math.cos(target_yaw)
                  - offset_y * math.sin(target_yaw))
        goal_y = (target_y + offset_x * math.sin(target_yaw)
                  + offset_y * math.cos(target_yaw))
        goal_yaw = math.atan2(target_y - goal_y, target_x - goal_x)

        # On stocke le goal pour la logique de proximité
        self.goal_x = goal_x
        self.goal_y = goal_y
        self.goal_yaw = goal_yaw
        
        if not self.nav_client.wait_for_server(timeout_sec=5.0):
            self._finish_navigation(success=False, reason='server_unavailable')
            return
        
        goal_msg = NavigateToPose.Goal()
        goal_msg.pose = PoseStamped()
        goal_msg.pose.header.stamp = self.get_clock().now().to_msg()
        goal_msg.pose.header.frame_id = self.WORLD_FRAME
        goal_msg.pose.pose.position.x = goal_x
        goal_msg.pose.pose.position.y = goal_y
        goal_msg.pose.pose.position.z = 0.0
        goal_msg.pose.pose.orientation.z = math.sin(goal_yaw / 2.0)
        goal_msg.pose.pose.orientation.w = math.cos(goal_yaw / 2.0)
        
        self.is_navigating = True
        future = self.nav_client.send_goal_async(goal_msg)
        future.add_done_callback(self._goal_response_callback)
    
    def _goal_response_callback(self, future):
        self.goal_handle = future.result()
        
        if not self.goal_handle.accepted:
            self._finish_navigation(success=False, reason='rejected')
            return
        
        result_future = self.goal_handle.get_result_async()
        result_future.add_done_callback(self._goal_result_callback)
    
    def _goal_result_callback(self, future):
        # Si on a déjà "terminé" manuellement (proximity), on ignore
        if not self.is_navigating:
            self.get_logger().info('Nav2 result received but navigation already finished (probably proximity stop)')
            return

        status = future.result().status
        
        if status == GoalStatus.STATUS_SUCCEEDED:
            self._finish_navigation(success=True)
        elif status == GoalStatus.STATUS_CANCELED:
            self._finish_navigation(success=False, reason='canceled')
        elif status == GoalStatus.STATUS_ABORTED:
            self._finish_navigation(success=False, reason='aborted')
        else:
            self._finish_navigation(success=False, reason='unknown')
    
    def _cancel_navigation(self):
        if self.goal_handle is not None:
            self.goal_handle.cancel_goal_async()

    # ==================== LOGIQUE DE PROXIMITÉ ====================

    def _proximity_check_cb(self):
        """Timer: check si le robot est assez proche du goal, et si oui on stoppe tout."""
        if not self.is_navigating:
            return
        if self.goal_x is None or self.goal_y is None:
            return

        # Position actuelle du robot (lui-même) dans WORLD_FRAME
        pose = self._get_robot_position(self.robot_id)
        self.get_logger().info(f'Proximity check: robot pose={pose}, goal=({self.goal_x}, {self.goal_y})')
        if pose is None:
            return

        rx, ry, _ = pose
        dx = self.goal_x - rx
        dy = self.goal_y - ry
        dist = math.sqrt(dx * dx + dy * dy)

        if dist < self.proximity_threshold:
            self.get_logger().info(
                f'Proximity reached (dist={dist:.3f} < {self.proximity_threshold}), '
                f'stopping robot and finishing navigation.'
            )

            # 1) On publie un twist nul pour être sûr qu’il arrête
            twist = Twist()
            twist.linear.x = 0.0
            twist.linear.y = 0.0
            twist.linear.z = 0.0
            twist.angular.x = 0.0
            twist.angular.y = 0.0
            twist.angular.z = 0.0
            self.cmd_vel_pub.publish(twist)

            # 2) On cancel le goal Nav2 (il va probablement renvoyer STATUS_CANCELED plus tard)
            if self.goal_handle is not None:
                self.goal_handle.cancel_goal_async()

            # 3) On considère la navigation comme réussie au niveau de la logique de flotte
            self._finish_navigation(success=True, reason='proximity_reached')

    # ==================== FIN NAVIGATION ====================

    def _finish_navigation(self, success: bool = True, reason: str = 'completed'):
        self.is_navigating = False
        self.goal_handle = None
        self.goal_x = None
        self.goal_y = None
        self.goal_yaw = None
        
        done_msg = String()
        done_msg.data = json.dumps({
            'event': 'p2p_done',
            'success': success,
            'reason': reason,
            'target_robot': self.target_robot
        })
        self.done_pub.publish(done_msg)
        self.target_robot = None


def main(args: Optional[list] = None) -> None:
    rclpy.init(args=args)
    node = P2PNode()
    try:
        rclpy.spin(node)
    except KeyboardInterrupt:
        pass
    finally:
        node.destroy_node()
        rclpy.shutdown()


if __name__ == '__main__':
    main()
