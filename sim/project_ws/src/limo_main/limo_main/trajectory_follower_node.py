#!/usr/bin/env python3
import json
import math
from typing import Optional

import rclpy
from rclpy.node import Node
from rclpy.action import ActionClient
from std_msgs.msg import String
from nav2_msgs.action import FollowWaypoints
from geometry_msgs.msg import PoseStamped
from action_msgs.msg import GoalStatus


class TrajectoryFollowerNode(Node):
    
    def __init__(self):
        super().__init__('trajectory_follower_node')
        
        self.trajectory_sub = self.create_subscription(
            String, 'follow_trajectory', self.trajectory_callback, 10
        )
        
        # Publisher to signal completion
        self.done_pub = self.create_publisher(String, 'done', 10)
        
        # Action client for FollowWaypoints
        self.follow_waypoints_client = ActionClient(self, FollowWaypoints, 'follow_waypoints')
        
        # State
        self.waypoints = []
        self.is_following = False
        
        self.get_logger().info(f'✓ TrajectoryFollowerNode initialized with FollowWaypoints')
        self.get_logger().info(f'  Namespace: {self.get_namespace()}')
    
    def trajectory_callback(self, msg: String):
        try:
            self.waypoints = json.loads(msg.data)
            self.is_following = True
            
            self.get_logger().info(
                f'\n\033[1;33m{"="*70}\n'
                f'[TRAJECTORY_FOLLOWER] TRAJECTORY RECEIVED\n'
                f'Namespace: {self.get_namespace()}\n'
                f'Number of waypoints: {len(self.waypoints)}\n'
                f'{"="*70}\033[0m'
            )
            
            for i, wp in enumerate(self.waypoints):
                self.get_logger().info(
                    f'\033[1;33m[TRAJECTORY_FOLLOWER] INPUT Waypoint {i+1}: '
                    f'x={wp["x"]:.4f}m, y={wp["y"]:.4f}m, θ={wp.get("theta", 0.0):.4f}rad\033[0m'
                )
            
            # Start following the trajectory
            if self.waypoints:
                self._start_trajectory()
            else:
                self.get_logger().warn('Received empty trajectory')
                self.is_following = False
                
        except json.JSONDecodeError as e:
            self.get_logger().error(f'Failed to parse trajectory JSON: {e}')
        except Exception as e:
            self.get_logger().error(f'Error in trajectory callback: {e}')
    
    def _start_trajectory(self):
        """Start trajectory using FollowWaypoints action"""
        self.get_logger().info('🔍 Waiting for Nav2 FollowWaypoints action server...')
        
        if not self.follow_waypoints_client.wait_for_server(timeout_sec=5.0):
            self.get_logger().error('✗ FollowWaypoints action server not available!')
            self._finish_trajectory(success=False, reason='server_unavailable')
            return
        
        self.get_logger().info('✓ FollowWaypoints action server ready')
        self._send_all_waypoints()
    
    def _send_all_waypoints(self):
        """Send all waypoints at once using FollowWaypoints action"""
        self.get_logger().info(
            f'\n\033[1;36m{"="*70}\n'
            f'[TRAJECTORY_FOLLOWER] SENDING TO NAV2\n'
            f'Number of waypoints: {len(self.waypoints)}\n'
            f'{"="*70}\033[0m'
        )
        
        # Create goal message with all waypoints
        goal_msg = FollowWaypoints.Goal()
        
        for i, waypoint in enumerate(self.waypoints):
            x = waypoint.get('x', 0.0)
            y = waypoint.get('y', 0.0)
            theta = waypoint.get('theta', 0.0)
            
            # Create PoseStamped for each waypoint
            pose = PoseStamped()
            pose.header.stamp = self.get_clock().now().to_msg()
            pose.header.frame_id = 'world'  # Using global map frame
            pose.pose.position.x = x
            pose.pose.position.y = y
            pose.pose.position.z = 0.0
            
            # Convert theta to quaternion
            pose.pose.orientation.x = 0.0
            pose.pose.orientation.y = 0.0
            pose.pose.orientation.z = math.sin(theta / 2.0)
            pose.pose.orientation.w = math.cos(theta / 2.0)
            
            goal_msg.poses.append(pose)
            
            self.get_logger().info(
                f'\033[1;36m[TRAJECTORY_FOLLOWER] OUTPUT Waypoint {i+1}: '
                f'frame_id={pose.header.frame_id}, '
                f'x={x:.4f}m, y={y:.4f}m, θ={theta:.4f}rad\033[0m'
            )
        
        self.get_logger().info(
            f'\033[1;36m[TRAJECTORY_FOLLOWER] Sending {len(goal_msg.poses)} poses to FollowWaypoints action\033[0m'
        )
        
        # Send goal
        send_goal_future = self.follow_waypoints_client.send_goal_async(
            goal_msg,
            feedback_callback=self._feedback_callback
        )
        send_goal_future.add_done_callback(self._goal_response_callback)
    
    # === FollowWaypoints callbacks ===
    
    def _feedback_callback(self, feedback_msg):
        """Handle feedback during FollowWaypoints"""
        feedback = feedback_msg.feedback
        current_waypoint = feedback.current_waypoint
        
        self.get_logger().info(
            f'Following waypoint {current_waypoint + 1}/{len(self.waypoints)}',
            throttle_duration_sec=10.0
        )
    
    def _goal_response_callback(self, future):
        """Handle goal acceptance/rejection"""
        goal_handle = future.result()
        
        if not goal_handle.accepted:
            self.get_logger().warn('Trajectory was rejected by Nav2')
            self._finish_trajectory(success=False, reason='rejected')
            return
        
        self.get_logger().info('Trajectory accepted by Nav2, navigating...')
        
        # Wait for result
        result_future = goal_handle.get_result_async()
        result_future.add_done_callback(self._goal_result_callback)
    
    def _goal_result_callback(self, future):
        """Handle FollowWaypoints result"""
        result = future.result()
        status = result.status
        missed_waypoints = result.result.missed_waypoints
        
        if status == GoalStatus.STATUS_SUCCEEDED:
            if len(missed_waypoints) == 0:
                self.get_logger().info(
                    f'Trajectory completed! Reached all {len(self.waypoints)} waypoints'
                )
                self._finish_trajectory(success=True)
            else:
                self.get_logger().warn(
                    f'Trajectory completed but missed {len(missed_waypoints)} waypoint(s): {missed_waypoints}'
                )
                self._finish_trajectory(success=False, reason='missed_waypoints')
            
        elif status == GoalStatus.STATUS_CANCELED:
            self.get_logger().warn('Trajectory was canceled')
            self._finish_trajectory(success=False, reason='canceled')
            
        elif status == GoalStatus.STATUS_ABORTED:
            self.get_logger().error(
                f'Trajectory ABORTED. Missed waypoints: {missed_waypoints if missed_waypoints else "unknown"}'
            )
            self._finish_trajectory(success=False, reason='aborted')
            
        else:
            self.get_logger().warn(f'Trajectory ended with unexpected status: {status}')
            self._finish_trajectory(success=False, reason='unknown')
    
    def _finish_trajectory(self, success: bool = True, reason: str = 'completed'):
        """Signal trajectory completion with status"""
        self.is_following = False
        
        # Publish done signal with status information
        done_msg = String()
        status_data = {
            'event': 'trajectory_done',
            'success': success,
            'reason': reason
        }
        done_msg.data = json.dumps(status_data)
        self.done_pub.publish(done_msg)
        
        if success:
            self.get_logger().info(f'✓ Trajectory finished successfully')
        else:
            self.get_logger().warn(f'✗ Trajectory failed: {reason}')


def main(args: Optional[list] = None) -> None:
    rclpy.init(args=args)
    node = TrajectoryFollowerNode()
    
    try:
        rclpy.spin(node)
    except KeyboardInterrupt:
        node.get_logger().info("Shutting down trajectory follower node...")
    finally:
        node.destroy_node()
        rclpy.shutdown()


if __name__ == '__main__':
    main()
