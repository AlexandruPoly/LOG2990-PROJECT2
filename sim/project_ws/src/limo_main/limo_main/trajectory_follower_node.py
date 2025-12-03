#!/usr/bin/env python3
"""Node pour suivre une trajectoire de waypoints via Nav2."""

import json
import math
import rclpy
from rclpy.node import Node
from rclpy.action import ActionClient
from std_msgs.msg import String
from nav2_msgs.action import NavigateToPose
from geometry_msgs.msg import PoseStamped
from action_msgs.msg import GoalStatus


class TrajectoryFollowerNode(Node):
    
    def __init__(self):
        super().__init__('trajectory_follower_node')
        
        self.robot_id = self.get_namespace().strip('/') or 'limo1'
        self.map_frame = f'{self.robot_id}/map'
        
        self.create_subscription(String, 'follow_trajectory', self.on_trajectory, 10)
        self.done_pub = self.create_publisher(String, 'done', 10)
        self.nav_client = ActionClient(self, NavigateToPose, f'/{self.robot_id}/navigate_to_pose')
        
        self.waypoints = []
        self.current_idx = 0
        
        self.get_logger().info(f'TrajectoryFollower ready for {self.robot_id}')
    
    def on_trajectory(self, msg: String):
        """Reçoit une trajectoire et commence la navigation."""
        try:
            self.waypoints = json.loads(msg.data)
            self.current_idx = 0
            self.get_logger().info(f'Received {len(self.waypoints)} waypoints')
            self.go_to_next()
        except Exception as e:
            self.get_logger().error(f'Error: {e}')
            self.publish_done(False, str(e))
    
    def go_to_next(self):
        """Navigue vers le prochain waypoint."""
        if self.current_idx >= len(self.waypoints):
            self.get_logger().info('✓ Trajectory completed')
            self.publish_done(True, 'completed')
            return
        
        if not self.nav_client.wait_for_server(timeout_sec=2.0):
            self.get_logger().error('Nav2 not available')
            self.publish_done(False, 'nav2_unavailable')
            return
        
        wp = self.waypoints[self.current_idx]
        x, y, theta = wp.get('x', 0.0), wp.get('y', 0.0), wp.get('theta', 0.0)
        
        goal = NavigateToPose.Goal()
        goal.pose.header.frame_id = self.map_frame
        goal.pose.header.stamp = self.get_clock().now().to_msg()
        goal.pose.pose.position.x = x
        goal.pose.pose.position.y = y
        goal.pose.pose.orientation.z = math.sin(theta / 2.0)
        goal.pose.pose.orientation.w = math.cos(theta / 2.0)
        
        self.get_logger().info(f'→ Waypoint {self.current_idx + 1}/{len(self.waypoints)}: ({x:.2f}, {y:.2f})')
        self.nav_client.send_goal_async(goal).add_done_callback(self.on_goal_response)
    
    def on_goal_response(self, future):
        """Callback quand le goal est accepté/rejeté."""
        goal_handle = future.result()
        if not goal_handle.accepted:
            self.get_logger().warn(f'Waypoint {self.current_idx + 1} rejected, skipping')
            self.current_idx += 1
            self.go_to_next()
            return
        goal_handle.get_result_async().add_done_callback(self.on_goal_result)
    
    def on_goal_result(self, future):
        """Callback quand le waypoint est atteint ou échoué."""
        status = future.result().status
        if status == GoalStatus.STATUS_SUCCEEDED:
            self.get_logger().info(f'✓ Waypoint {self.current_idx + 1} reached')
        else:
            self.get_logger().warn(f'✗ Waypoint {self.current_idx + 1} failed')
        self.current_idx += 1
        self.go_to_next()
    
    def publish_done(self, success: bool, reason: str):
        """Publie le résultat de la trajectoire."""
        msg = String()
        msg.data = json.dumps({'event': 'trajectory_done', 'success': success, 'reason': reason})
        self.done_pub.publish(msg)


def main(args=None):
    rclpy.init(args=args)
    node = TrajectoryFollowerNode()
    try:
        rclpy.spin(node)
    except KeyboardInterrupt:
        pass
    finally:
        node.destroy_node()
        rclpy.shutdown()


if __name__ == '__main__':
    main()
