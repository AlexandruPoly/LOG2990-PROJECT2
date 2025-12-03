#!/usr/bin/env python3
"""
Trajectory follower using sequential NavigateToPose goals.
Transforms waypoints from world frame to robot's local map frame.
"""
import json
import math
from typing import Optional

import rclpy
from rclpy.node import Node
from rclpy.action import ActionClient
from std_msgs.msg import String
from nav2_msgs.action import NavigateToPose
from geometry_msgs.msg import PoseStamped, Twist
from action_msgs.msg import GoalStatus
from tf2_ros import Buffer, TransformListener
import tf2_geometry_msgs


class TrajectoryFollowerNode(Node):
    
    def __init__(self):
        super().__init__('trajectory_follower_node')
        
        # Get namespace to determine local frame
        ns = self.get_namespace().strip('/')
        self.robot_id = ns if ns else 'limo1'
        self.local_frame = f'{self.robot_id}/map'
        self.world_frame = 'world'
        
        # TF2 for transforming waypoints
        self.tf_buffer = Buffer()
        self.tf_listener = TransformListener(self.tf_buffer, self)
        
        self.trajectory_sub = self.create_subscription(
            String, 'follow_trajectory', self.trajectory_callback, 10
        )
        
        self.done_pub = self.create_publisher(String, 'done', 10)
        self.cmd_vel_pub = self.create_publisher(Twist, 'cmd_vel', 10)
        
        self.nav_client = ActionClient(self, NavigateToPose, 'navigate_to_pose')
        
        # State
        self.waypoints = []
        self.current_index = 0
        self.is_following = False
        self.goal_handle = None
        
        self.get_logger().info('=' * 50)
        self.get_logger().info('TrajectoryFollowerNode STARTED')
        self.get_logger().info(f'  Robot: {self.robot_id}')
        self.get_logger().info(f'  World frame: {self.world_frame}')
        self.get_logger().info(f'  Local frame: {self.local_frame}')
        self.get_logger().info('=' * 50)
    
    def _transform_to_local(self, x: float, y: float, theta: float) -> Optional[tuple]:
        """Transform a pose from world frame to local robot map frame."""
        try:
            # Create pose in world frame
            pose = PoseStamped()
            pose.header.stamp = self.get_clock().now().to_msg()
            pose.header.frame_id = self.world_frame
            pose.pose.position.x = x
            pose.pose.position.y = y
            pose.pose.position.z = 0.0
            pose.pose.orientation.z = math.sin(theta / 2.0)
            pose.pose.orientation.w = math.cos(theta / 2.0)
            
            # Get transform world -> local
            transform = self.tf_buffer.lookup_transform(
                self.local_frame, self.world_frame, rclpy.time.Time()
            )
            
            # Apply transform
            transformed = tf2_geometry_msgs.do_transform_pose_stamped(pose, transform)
            
            # Extract yaw from quaternion
            q = transformed.pose.orientation
            local_theta = math.atan2(2.0 * (q.w * q.z + q.x * q.y), 
                                     1.0 - 2.0 * (q.y * q.y + q.z * q.z))
            
            return (
                transformed.pose.position.x,
                transformed.pose.position.y,
                local_theta
            )
            
        except Exception as e:
            self.get_logger().error(f'TF transform failed: {e}')
            return None
    
    def _stop_robot(self):
        """Send zero velocity to stop the robot."""
        stop_msg = Twist()
        self.cmd_vel_pub.publish(stop_msg)
        self.get_logger().info('STOP command sent')
    
    def trajectory_callback(self, msg: String):
        self.get_logger().info('=' * 50)
        self.get_logger().info('RECEIVED TRAJECTORY MESSAGE')
        
        if self.is_following:
            self.get_logger().warn('Already following, canceling current')
            self._cancel_current_goal()
            self._stop_robot()
        
        try:
            self.waypoints = json.loads(msg.data)
            
            if not self.waypoints:
                self.get_logger().warn('Empty trajectory')
                return
            
            self.get_logger().info(f'Parsed {len(self.waypoints)} waypoints (world frame):')
            for i, wp in enumerate(self.waypoints):
                self.get_logger().info(f'  WP[{i+1}]: x={wp.get("x", 0):.3f}, y={wp.get("y", 0):.3f}')
            
            self.current_index = 0
            self.is_following = True
            self._navigate_to_next()
            
        except json.JSONDecodeError as e:
            self.get_logger().error(f'JSON parse error: {e}')
        except Exception as e:
            self.get_logger().error(f'Error: {e}')
    
    def _navigate_to_next(self):
        """Navigate to the next waypoint."""
        if self.current_index >= len(self.waypoints):
            self._finish(success=True)
            return
        
        if not self.nav_client.wait_for_server(timeout_sec=5.0):
            self.get_logger().error('NavigateToPose server unavailable')
            self._finish(success=False, reason='server_unavailable')
            return
        
        wp = self.waypoints[self.current_index]
        world_x = wp.get('x', 0.0)
        world_y = wp.get('y', 0.0)
        world_theta = wp.get('theta', 0.0)
        
        # Transform from world to local frame
        local = self._transform_to_local(world_x, world_y, world_theta)
        
        if local is None:
            self.get_logger().error('Cannot transform waypoint, using world coords directly')
            local_x, local_y, local_theta = world_x, world_y, world_theta
            frame_to_use = self.world_frame
        else:
            local_x, local_y, local_theta = local
            frame_to_use = self.local_frame
        
        self.get_logger().info('=' * 50)
        self.get_logger().info(f'GOAL {self.current_index + 1}/{len(self.waypoints)}')
        self.get_logger().info(f'  World: x={world_x:.3f}, y={world_y:.3f}')
        self.get_logger().info(f'  Local ({frame_to_use}): x={local_x:.3f}, y={local_y:.3f}')
        self.get_logger().info('=' * 50)
        
        goal = NavigateToPose.Goal()
        goal.pose.header.stamp = self.get_clock().now().to_msg()
        goal.pose.header.frame_id = frame_to_use
        goal.pose.pose.position.x = local_x
        goal.pose.pose.position.y = local_y
        goal.pose.pose.position.z = 0.0
        goal.pose.pose.orientation.z = math.sin(local_theta / 2.0)
        goal.pose.pose.orientation.w = math.cos(local_theta / 2.0)
        
        future = self.nav_client.send_goal_async(goal)
        future.add_done_callback(self._goal_response_callback)
    
    def _goal_response_callback(self, future):
        self.goal_handle = future.result()
        
        if not self.goal_handle.accepted:
            self.get_logger().warn(f'Goal {self.current_index + 1} REJECTED')
            self._finish(success=False, reason='rejected')
            return
        
        self.get_logger().info(f'Goal {self.current_index + 1} ACCEPTED')
        result_future = self.goal_handle.get_result_async()
        result_future.add_done_callback(self._goal_result_callback)
    
    def _goal_result_callback(self, future):
        status = future.result().status
        
        status_names = {
            GoalStatus.STATUS_SUCCEEDED: 'SUCCEEDED',
            GoalStatus.STATUS_CANCELED: 'CANCELED',
            GoalStatus.STATUS_ABORTED: 'ABORTED',
        }
        status_name = status_names.get(status, f'STATUS_{status}')
        self.get_logger().info(f'Goal {self.current_index + 1} result: {status_name}')
        
        if status == GoalStatus.STATUS_SUCCEEDED:
            self.get_logger().info(f'REACHED waypoint {self.current_index + 1}')
            self.current_index += 1
            self._navigate_to_next()
            
        elif status == GoalStatus.STATUS_CANCELED:
            self._stop_robot()
            self._finish(success=False, reason='canceled')
            
        elif status == GoalStatus.STATUS_ABORTED:
            self._stop_robot()
            self._finish(success=False, reason='aborted')
            
        else:
            self._stop_robot()
            self._finish(success=False, reason='unknown')
    
    def _cancel_current_goal(self):
        if self.goal_handle is not None:
            self.goal_handle.cancel_goal_async()
            self.goal_handle = None
    
    def _finish(self, success: bool = True, reason: str = 'completed'):
        self.is_following = False
        self.goal_handle = None
        self._stop_robot()
        
        done_msg = String()
        done_msg.data = json.dumps({
            'event': 'trajectory_done',
            'success': success,
            'reason': reason,
            'waypoints_completed': self.current_index,
            'waypoints_total': len(self.waypoints)
        })
        self.done_pub.publish(done_msg)
        
        self.get_logger().info('=' * 50)
        if success:
            self.get_logger().info(f'TRAJECTORY COMPLETED: {self.current_index}/{len(self.waypoints)}')
        else:
            self.get_logger().warn(f'TRAJECTORY FAILED: {reason} at {self.current_index}/{len(self.waypoints)}')
        self.get_logger().info('=' * 50)


def main(args: Optional[list] = None) -> None:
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
