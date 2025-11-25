#!/usr/bin/env python3
import json
import math
from typing import Optional

import rclpy
from rclpy.node import Node
from rclpy.action import ActionClient
from std_msgs.msg import String
from nav2_msgs.action import NavigateToPose
from geometry_msgs.msg import PoseStamped
from action_msgs.msg import GoalStatus

# à changer
class TrajectoryFollowerNode(Node):
    
    def __init__(self):
        super().__init__('trajectory_follower_node')
        
        self.trajectory_sub = self.create_subscription(
            String, 'follow_trajectory', self.trajectory_callback, 10
        )
        
        # Publisher to signal completion
        self.done_pub = self.create_publisher(String, 'done', 10)
        
        # Nav2 action client
        self.nav_client = ActionClient(self, NavigateToPose, 'navigate_to_pose')
        
        # State
        self.waypoints = []
        self.current_waypoint_index = 0
        self.is_following = False
        
        self.get_logger().info(f'TrajectoryFollowerNode initialized in namespace: {self.get_namespace()}')
    
    def trajectory_callback(self, msg: String):
        try:
            self.waypoints = json.loads(msg.data)
            self.current_waypoint_index = 0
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
                self._send_next_waypoint()
            else:
                self.get_logger().warn('Received empty trajectory')
                self.is_following = False
                
        except json.JSONDecodeError as e:
            self.get_logger().error(f'Failed to parse trajectory JSON: {e}')
        except Exception as e:
            self.get_logger().error(f'Error in trajectory callback: {e}')
    
    def _send_next_waypoint(self):
        """Send the next waypoint to Nav2"""
        if not self.is_following or self.current_waypoint_index >= len(self.waypoints):
            self._finish_trajectory()
            return
        
        waypoint = self.waypoints[self.current_waypoint_index]
        x = waypoint.get('x', 0.0)
        y = waypoint.get('y', 0.0)
        theta = waypoint.get('theta', 0.0)
        
        self.get_logger().info(
            f'Navigating to waypoint {self.current_waypoint_index + 1}/{len(self.waypoints)}: '
            f'x={x:.2f}, y={y:.2f}, theta={theta:.2f}'
        )
        
        # Wait for Nav2 action server
        if not self.nav_client.wait_for_server(timeout_sec=2.0):
            self.get_logger().error('Nav2 action server not available')
            self._finish_trajectory()
            return
        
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
        send_goal_future = self.nav_client.send_goal_async(goal_msg)
        send_goal_future.add_done_callback(self._goal_response_callback)
    
    def _goal_response_callback(self, future):
        """Handle goal acceptance/rejection"""
        goal_handle = future.result()
        
        if not goal_handle.accepted:
            self.get_logger().warn(
                f'Waypoint {self.current_waypoint_index + 1} was rejected by Nav2'
            )
            # Try next waypoint
            self.current_waypoint_index += 1
            self._send_next_waypoint()
            return
        
        self.get_logger().info(f'Waypoint {self.current_waypoint_index + 1} accepted')
        
        # Wait for result
        result_future = goal_handle.get_result_async()
        result_future.add_done_callback(self._goal_result_callback)
    
    def _goal_result_callback(self, future):
        """Handle waypoint completion"""
        status = future.result().status
        waypoint = self.waypoints[self.current_waypoint_index]
        
        if status == GoalStatus.STATUS_SUCCEEDED:
            self.get_logger().info(
                f'✓ Reached waypoint {self.current_waypoint_index + 1}/{len(self.waypoints)} '
                f'at x={waypoint["x"]:.2f}, y={waypoint["y"]:.2f}'
            )
            # Move to next waypoint
            self.current_waypoint_index += 1
            self._send_next_waypoint()
            
        elif status == GoalStatus.STATUS_CANCELED:
            self.get_logger().warn('✗ Navigation was canceled, stopping trajectory')
            self._finish_trajectory()
            
        elif status == GoalStatus.STATUS_ABORTED:
            self.get_logger().error(
                f'✗ Waypoint {self.current_waypoint_index + 1}/{len(self.waypoints)} ABORTED '
                f'(x={waypoint["x"]:.2f}, y={waypoint["y"]:.2f}) - Goal may be unreachable or blocked. '
                f'Skipping to next waypoint...'
            )
            # Try next waypoint
            self.current_waypoint_index += 1
            self._send_next_waypoint()
            
        else:
            self.get_logger().warn(
                f'✗ Navigation ended with status: {status} '
                f'(UNKNOWN={GoalStatus.STATUS_UNKNOWN}, '
                f'EXECUTING={GoalStatus.STATUS_EXECUTING}, '
                f'CANCELING={GoalStatus.STATUS_CANCELING})'
            )
            self._finish_trajectory()
    
    def _finish_trajectory(self):
        """Signal trajectory completion"""
        self.is_following = False
        
        if self.current_waypoint_index >= len(self.waypoints):
            self.get_logger().info(
                f'━━━ ✓ Trajectory completed! Reached all {len(self.waypoints)} waypoints ━━━'
            )
        else:
            self.get_logger().warn(
                f'━━━ Trajectory stopped at waypoint {self.current_waypoint_index}/{len(self.waypoints)} ━━━'
            )
        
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
