#!/usr/bin/env python3
import json
import math
from typing import Optional

import rclpy
from rclpy.node import Node
from rclpy.action import ActionClient
from std_msgs.msg import String
from geometry_msgs.msg import PoseStamped
from nav2_msgs.action import NavigateToPose
from action_msgs.msg import GoalStatus


class ReturnHomeNode(Node):
    
    def __init__(self):
        super().__init__('return_home_node')
        
        self.robot_id = self.get_namespace().strip('/') or 'default'
        self.local_frame = f'{self.robot_id}/map'
        
        self.home_sub = self.create_subscription(String, 'return_home', self.home_callback, 10)
        self.done_pub = self.create_publisher(String, 'done', 10)
        self.nav_client = ActionClient(self, NavigateToPose, 'navigate_to_pose')
        
        self.is_navigating = False
        self.goal_handle = None
        
        self.get_logger().info(f'ReturnHomeNode initialized for {self.robot_id}')
    
    def home_callback(self, msg: String):
        if self.is_navigating:
            self._cancel_navigation()
        
        self.get_logger().info(f'Returning to home (0,0) in {self.local_frame}')
        self._navigate_home()
    
    def _navigate_home(self):
        if not self.nav_client.wait_for_server(timeout_sec=5.0):
            self._finish_navigation(success=False, reason='server_unavailable')
            return
        
        goal_msg = NavigateToPose.Goal()
        goal_msg.pose = PoseStamped()
        goal_msg.pose.header.stamp = self.get_clock().now().to_msg()
        goal_msg.pose.header.frame_id = self.local_frame
        goal_msg.pose.pose.position.x = 0.0
        goal_msg.pose.pose.position.y = 0.0
        goal_msg.pose.pose.position.z = 0.0
        goal_msg.pose.pose.orientation.w = 1.0
        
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
    
    def _finish_navigation(self, success: bool = True, reason: str = 'completed'):
        self.is_navigating = False
        self.goal_handle = None
        
        done_msg = String()
        done_msg.data = json.dumps({
            'event': 'return_home_done',
            'success': success,
            'reason': reason
        })
        self.done_pub.publish(done_msg)
        
        if success:
            self.get_logger().info('Returned home successfully')
        else:
            self.get_logger().warn(f'Return home failed: {reason}')


def main(args: Optional[list] = None) -> None:
    rclpy.init(args=args)
    node = ReturnHomeNode()
    try:
        rclpy.spin(node)
    except KeyboardInterrupt:
        pass
    finally:
        node.destroy_node()
        rclpy.shutdown()


if __name__ == '__main__':
    main()
