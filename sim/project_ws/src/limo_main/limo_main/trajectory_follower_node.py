#!/usr/bin/env python3
import json
import math
from typing import Optional

import rclpy
from rclpy.node import Node
from rclpy.action import ActionClient
from std_msgs.msg import String
from nav2_msgs.action import FollowWaypoints, NavigateToPose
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
        
        # Try FollowWaypoints first (preferred), fallback to NavigateToPose
        self.follow_waypoints_client = ActionClient(self, FollowWaypoints, 'follow_waypoints')
        self.navigate_to_pose_client = ActionClient(self, NavigateToPose, 'navigate_to_pose')
        
        # State
        self.waypoints = []
        self.current_waypoint_index = 0
        self.is_following = False
        self.use_waypoint_follower = None  # Will be determined on first use
        
        self.get_logger().info(f'TrajectoryFollowerNode initialized in namespace: {self.get_namespace()}')
    
    def trajectory_callback(self, msg: String):
        try:
            self.waypoints = json.loads(msg.data)
            self.current_waypoint_index = 0
            self.is_following = True
            
            self.get_logger().info(
                f'━━━ Starting trajectory with {len(self.waypoints)} waypoints ━━━'
            )
            
            # Log all waypoints
            for i, wp in enumerate(self.waypoints):
                self.get_logger().info(
                    f'  Waypoint {i+1}: x={wp["x"]:.2f}m, y={wp["y"]:.2f}m, θ={wp.get("theta", 0.0):.2f}rad'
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
        """Detect which action server is available and start trajectory"""
        # Only check once per node lifetime
        if self.use_waypoint_follower is None:
            self.get_logger().info('🔍 Checking which navigation method is available...')
            
            # Try FollowWaypoints first (faster for multiple waypoints)
            if self.follow_waypoints_client.wait_for_server(timeout_sec=2.0):
                self.use_waypoint_follower = True
                self.get_logger().info('✓ Using Nav2 FollowWaypoints (batch mode)')
            elif self.navigate_to_pose_client.wait_for_server(timeout_sec=2.0):
                self.use_waypoint_follower = False
                self.get_logger().info('✓ Using NavigateToPose (sequential mode)')
            else:
                self.get_logger().error('✗ No navigation action server available!')
                self._finish_trajectory()
                return
        
        # Use the appropriate method
        if self.use_waypoint_follower:
            self._send_all_waypoints()
        else:
            self._send_next_waypoint()
    
    def _send_all_waypoints(self):
        """Send all waypoints at once using FollowWaypoints action"""
        self.get_logger().info(f'📤 Sending {len(self.waypoints)} waypoints to Nav2 FollowWaypoints...')
        
        # Create goal message with all waypoints
        goal_msg = FollowWaypoints.Goal()
        
        for i, waypoint in enumerate(self.waypoints):
            x = waypoint.get('x', 0.0)
            y = waypoint.get('y', 0.0)
            theta = waypoint.get('theta', 0.0)
            
            # Create PoseStamped for each waypoint
            pose = PoseStamped()
            pose.header.stamp = self.get_clock().now().to_msg()
            pose.header.frame_id = 'map'
            pose.pose.position.x = x
            pose.pose.position.y = y
            pose.pose.position.z = 0.0
            
            # Convert theta to quaternion
            pose.pose.orientation.x = 0.0
            pose.pose.orientation.y = 0.0
            pose.pose.orientation.z = math.sin(theta / 2.0)
            pose.pose.orientation.w = math.cos(theta / 2.0)
            
            goal_msg.poses.append(pose)
        
        self.get_logger().info(f'Sending {len(goal_msg.poses)} waypoints to Nav2...')
        
        # Send goal
        send_goal_future = self.follow_waypoints_client.send_goal_async(
            goal_msg,
            feedback_callback=self._feedback_callback_batch
        )
        send_goal_future.add_done_callback(self._goal_response_callback_batch)
    
    def _send_next_waypoint(self):
        """Send next waypoint using NavigateToPose (sequential fallback)"""
        if self.current_waypoint_index >= len(self.waypoints):
            self.get_logger().warn('Attempted to send waypoint beyond trajectory length')
            self._finish_trajectory()
            return
        
        # Get current waypoint
        waypoint = self.waypoints[self.current_waypoint_index]
        x = waypoint.get('x', 0.0)
        y = waypoint.get('y', 0.0)
        theta = waypoint.get('theta', 0.0)
        
        self.get_logger().info(
            f'→ Waypoint {self.current_waypoint_index + 1}/{len(self.waypoints)}: '
            f'x={x:.2f}, y={y:.2f}, θ={theta:.2f}'
        )
        
        # Create goal message
        goal_msg = NavigateToPose.Goal()
        goal_msg.pose.header.stamp = self.get_clock().now().to_msg()
        goal_msg.pose.header.frame_id = 'map'
        goal_msg.pose.pose.position.x = x
        goal_msg.pose.pose.position.y = y
        goal_msg.pose.pose.position.z = 0.0
        
        # Convert theta to quaternion
        goal_msg.pose.pose.orientation.x = 0.0
        goal_msg.pose.pose.orientation.y = 0.0
        goal_msg.pose.pose.orientation.z = math.sin(theta / 2.0)
        goal_msg.pose.pose.orientation.w = math.cos(theta / 2.0)
        
        # Send goal
        send_goal_future = self.navigate_to_pose_client.send_goal_async(
            goal_msg,
            feedback_callback=self._feedback_callback_sequential
        )
        send_goal_future.add_done_callback(self._goal_response_callback_sequential)
    
    # === FollowWaypoints callbacks (batch mode) ===
    
    def _feedback_callback_batch(self, feedback_msg):
        """Handle feedback during FollowWaypoints"""
        feedback = feedback_msg.feedback
        current_waypoint = feedback.current_waypoint
        
        self.get_logger().info(
            f'📍 Following waypoint {current_waypoint + 1}/{len(self.waypoints)}',
            throttle_duration_sec=2.0
        )
    
    def _goal_response_callback_batch(self, future):
        """Handle FollowWaypoints goal acceptance/rejection"""
        goal_handle = future.result()
        
        if not goal_handle.accepted:
            self.get_logger().warn('✗ Waypoints trajectory was rejected by Nav2')
            self._finish_trajectory()
            return
        
        self.get_logger().info('✓ Waypoints trajectory accepted by Nav2')
        
        # Wait for result
        result_future = goal_handle.get_result_async()
        result_future.add_done_callback(self._goal_result_callback_batch)
    
    def _goal_result_callback_batch(self, future):
        """Handle FollowWaypoints result"""
        result = future.result()
        status = result.status
        missed_waypoints = result.result.missed_waypoints
        
        if status == GoalStatus.STATUS_SUCCEEDED:
            if len(missed_waypoints) == 0:
                self.get_logger().info(
                    f'━━━ ✓ Trajectory completed! Reached all {len(self.waypoints)} waypoints ━━━'
                )
            else:
                self.get_logger().warn(
                    f'✓ Trajectory completed but missed {len(missed_waypoints)} waypoint(s): {missed_waypoints}'
                )
            self._finish_trajectory()
            
        elif status == GoalStatus.STATUS_CANCELED:
            self.get_logger().warn('✗ Trajectory was canceled')
            self._finish_trajectory()
            
        elif status == GoalStatus.STATUS_ABORTED:
            self.get_logger().error(
                f'✗ Trajectory ABORTED. Missed waypoints: {missed_waypoints if missed_waypoints else "unknown"}'
            )
            self._finish_trajectory()
            
        else:
            self.get_logger().warn(f'✗ Trajectory ended with unexpected status: {status}')
            self._finish_trajectory()
    
    # === NavigateToPose callbacks (sequential mode) ===
    
    def _feedback_callback_sequential(self, feedback_msg):
        """Handle feedback during NavigateToPose"""
        feedback = feedback_msg.feedback
        distance_remaining = feedback.distance_remaining
        
        self.get_logger().info(
            f'  {distance_remaining:.2f}m remaining to waypoint {self.current_waypoint_index + 1}/{len(self.waypoints)}',
            throttle_duration_sec=3.0
        )
    
    def _goal_response_callback_sequential(self, future):
        """Handle NavigateToPose goal acceptance/rejection"""
        goal_handle = future.result()
        
        if not goal_handle.accepted:
            self.get_logger().error(f'✗ Waypoint {self.current_waypoint_index + 1} rejected')
            # Try next waypoint
            self.current_waypoint_index += 1
            if self.current_waypoint_index < len(self.waypoints):
                self._send_next_waypoint()
            else:
                self._finish_trajectory()
            return
        
        self.get_logger().info(f'✓ Waypoint {self.current_waypoint_index + 1} accepted')
        
        # Wait for result
        result_future = goal_handle.get_result_async()
        result_future.add_done_callback(self._goal_result_callback_sequential)
    
    def _goal_result_callback_sequential(self, future):
        """Handle NavigateToPose result"""
        result = future.result()
        status = result.status
        
        if status == GoalStatus.STATUS_SUCCEEDED:
            self.get_logger().info(f'✓ Waypoint {self.current_waypoint_index + 1} reached')
            
            # Move to next waypoint
            self.current_waypoint_index += 1
            
            if self.current_waypoint_index < len(self.waypoints):
                self._send_next_waypoint()
            else:
                self.get_logger().info(
                    f'━━━ ✓ Trajectory completed! Reached all {len(self.waypoints)} waypoints ━━━'
                )
                self._finish_trajectory()
            
        elif status == GoalStatus.STATUS_CANCELED:
            self.get_logger().warn(f'✗ Waypoint {self.current_waypoint_index + 1} canceled')
            self._finish_trajectory()
            
        elif status == GoalStatus.STATUS_ABORTED:
            self.get_logger().error(f'✗ Waypoint {self.current_waypoint_index + 1} aborted')
            
            # Try next waypoint
            self.current_waypoint_index += 1
            if self.current_waypoint_index < len(self.waypoints):
                self.get_logger().info('Attempting next waypoint...')
                self._send_next_waypoint()
            else:
                self.get_logger().warn('No more waypoints to attempt')
                self._finish_trajectory()
            
        else:
            self.get_logger().warn(f'✗ Waypoint {self.current_waypoint_index + 1} ended with status: {status}')
            self._finish_trajectory()
    
    def _finish_trajectory(self):
        """Signal trajectory completion"""
        self.is_following = False
        
        # Publish done signal
        done_msg = String()
        done_msg.data = 'trajectory_done'
        self.done_pub.publish(done_msg)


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
