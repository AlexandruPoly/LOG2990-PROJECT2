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
        
        # Nav2 FollowWaypoints action client
        self.nav_client = ActionClient(self, FollowWaypoints, 'follow_waypoints')
        
        # State
        self.waypoints = []
        self.is_following = False
        
        self.get_logger().info(f'TrajectoryFollowerNode initialized in namespace: {self.get_namespace()}')
    
    def trajectory_callback(self, msg: String):
        try:
            self.waypoints = json.loads(msg.data)
            self.is_following = True
            
            self.get_logger().info(
                f'--- Starting trajectory with {len(self.waypoints)} waypoints ---'
            )
            
            # Log 
            for i, wp in enumerate(self.waypoints):
                self.get_logger().info(
                    f'  Waypoint {i+1}: x={wp["x"]:.2f}m, y={wp["y"]:.2f}m, θ={wp.get("theta", 0.0):.2f}rad'
                )
            
            # Start following the trajectory
            if self.waypoints:
                self._send_waypoints()
            else:
                self.get_logger().warn('Received empty trajectory')
                self.is_following = False
                
        except json.JSONDecodeError as e:
            self.get_logger().error(f'Failed to parse trajectory JSON: {e}')
        except Exception as e:
            self.get_logger().error(f'Error in trajectory callback: {e}')
    
    def _send_waypoints(self):
        """Send all waypoints to Nav2 FollowWaypoints action"""
        # Wait for Nav2 action server
        if not self.nav_client.wait_for_server(timeout_sec=5.0):
            self.get_logger().error('Nav2 FollowWaypoints action server not available')
            self._finish_trajectory()
            return
        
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
        send_goal_future = self.nav_client.send_goal_async(
            goal_msg,
            feedback_callback=self._feedback_callback
        )
        send_goal_future.add_done_callback(self._goal_response_callback)
    
    def _feedback_callback(self, feedback_msg):
        """Handle feedback during waypoint following"""
        feedback = feedback_msg.feedback
        current_waypoint = feedback.current_waypoint
        
        if current_waypoint < len(self.waypoints):
            self.get_logger().info(
                f'Following waypoint {current_waypoint + 1}/{len(self.waypoints)}'
            )
    
    def _goal_response_callback(self, future):
        """Handle goal acceptance/rejection"""
        goal_handle = future.result()
        
        if not goal_handle.accepted:
            self.get_logger().warn('Waypoints trajectory was rejected by Nav2')
            self._finish_trajectory()
            return
        
        self.get_logger().info('Waypoints trajectory accepted by Nav2')
        
        # Wait for result
        result_future = goal_handle.get_result_async()
        result_future.add_done_callback(self._goal_result_callback)
    
    def _goal_result_callback(self, future):
        """Handle trajectory completion"""
        result = future.result()
        status = result.status
        missed_waypoints = result.result.missed_waypoints
        
        if status == GoalStatus.STATUS_SUCCEEDED:
            if len(missed_waypoints) == 0:
                self.get_logger().info(
                    f'━━━ ✓ Trajectory completed successfully! Reached all {len(self.waypoints)} waypoints ━━━'
                )
            else:
                self.get_logger().warn(
                    f'✓ Trajectory completed but missed {len(missed_waypoints)} waypoint(s): {missed_waypoints}'
                )
            self._finish_trajectory()
            
        elif status == GoalStatus.STATUS_CANCELED:
            self.get_logger().warn('✗ Trajectory navigation was canceled')
            self._finish_trajectory()
            
        elif status == GoalStatus.STATUS_ABORTED:
            self.get_logger().error(
                f'✗ Trajectory ABORTED - Some waypoints may be unreachable or blocked. '
                f'Missed waypoints: {missed_waypoints if missed_waypoints else "unknown"}'
            )
            self._finish_trajectory()
            
        else:
            self.get_logger().warn(
                f'✗ Trajectory ended with status: {status} '
                f'(UNKNOWN={GoalStatus.STATUS_UNKNOWN}, '
                f'EXECUTING={GoalStatus.STATUS_EXECUTING}, '
                f'CANCELING={GoalStatus.STATUS_CANCELING})'
            )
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
