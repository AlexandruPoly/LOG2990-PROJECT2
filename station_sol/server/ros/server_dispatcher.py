import asyncio
import json
import math

from rclpy.node import Node
from rclpy.action import ActionClient
from std_msgs.msg import String
from nav2_msgs.action import NavigateToPose
from action_msgs.msg import GoalStatus

from websocket import manager_ws


class ServerDispatcher(Node):
    def __init__(self):
        super().__init__('server_dispatcher')
        # Publisher is created immediately, no extra node/thread needed
        self.publisher = self.create_publisher(String, "/commands", 10)

        # Abonnement aux statuts de tous les robots (topic global)
        self.status_sub = self.create_subscription(
            String, '/fleet/status', self.status_callback, 10
        )
        
        # Abonnement aux messages utilisateur (échecs de trajectoire, etc.)
        self.message_sub = self.create_subscription(
            String, '/fleet/messages', self.message_callback, 10
        )

        # Nav2 action clients for each robot
        self.nav_clients = {}

        self.robot_states = {}
        
        # Store start positions for each robot
        self.start_positions = {}
        
        # Geofence command publishers for each robot
        self.geofence_publishers = {}

    def send_command(self, target: str, command: str):
        msg = String()
        msg.data = json.dumps({"target": target, "command": command})
        self.publisher.publish(msg)
        self.get_logger().info(f"Published {command} to {target}")

    def status_callback(self, msg: String):
        try:
            data = json.loads(msg.data)
            rid = data.get('robot_id', 'unknown')
            state = data.get('state', 'unknown')
            self.robot_states[rid] = state

            payload = {"robot_id": rid, "state": state}

            loop = asyncio.get_running_loop()
            loop.create_task(manager_ws.send_robot(payload))

        except Exception as e:
            self.get_logger().error(f"Failed to parse status: {e}")
    
    def message_callback(self, msg: String):
        """Handle user messages from robots (trajectory failures, etc.)"""
        try:
            data = json.loads(msg.data)
            robot_id = data.get('robot_id', 'unknown')
            msg_type = data.get('type', 'info')
            content = data.get('content', '')
            
            self.get_logger().info(f"Received message from {robot_id}: [{msg_type}] {content}")
            
            # Send message to all connected clients via WebSocket
            payload = {
                "type": msg_type,
                "content": content
            }
            
            loop = asyncio.get_running_loop()
            loop.create_task(manager_ws.send_message(payload))
            
        except Exception as e:
            self.get_logger().error(f"Failed to parse message: {e}")

    def publish_goal_pose(self, robot_id: str, x: float, y: float, theta: float) -> bool:
        try:
            # Create action client for this robot if it doesn't exist
            action_name = f"/{robot_id}/navigate_to_pose"
            if robot_id not in self.nav_clients:
                self.nav_clients[robot_id] = ActionClient(
                    self, NavigateToPose, action_name
                )
                self.get_logger().info(f"Created Nav2 action client for {action_name}")

            # Create the goal message
            goal_msg = NavigateToPose.Goal()
            goal_msg.pose.header.stamp = self.get_clock().now().to_msg()
            # Use namespaced frame_id (e.g., "limo2/map")
            goal_msg.pose.header.frame_id = f"{robot_id}/map"
            goal_msg.pose.pose.position.x = x
            goal_msg.pose.pose.position.y = y
            goal_msg.pose.pose.position.z = 0.0

            # Convert theta to quaternion (simple 2D rotation around Z-axis)
            goal_msg.pose.pose.orientation.x = 0.0
            goal_msg.pose.pose.orientation.y = 0.0
            goal_msg.pose.pose.orientation.z = math.sin(theta / 2.0)
            goal_msg.pose.pose.orientation.w = math.cos(theta / 2.0)

            # Wait for the action server (with timeout)
            client = self.nav_clients[robot_id]
            if not client.wait_for_server(timeout_sec=2.0):
                self.get_logger().warn(
                    f"Nav2 action server {action_name} not available"
                )
                return False

            # Send the goal asynchronously with callback
            send_goal_future = client.send_goal_async(
                goal_msg,
                feedback_callback=lambda feedback: self._nav_feedback_callback(robot_id, feedback)
            )
            send_goal_future.add_done_callback(
                lambda future: self._nav_response_callback(robot_id, future)
            )
            
            self.get_logger().info(
                f"Sent navigation goal to {action_name}: x={x:.3f}, y={y:.3f}, theta={theta:.3f}, frame={robot_id}/map"
            )
            return True

        except Exception as e:
            self.get_logger().error(f"Failed to send navigation goal: {e}")
            return False

    def _nav_feedback_callback(self, robot_id: str, feedback_msg):
        # Log navigation feedback (distance remaining, etc.)
        feedback = feedback_msg.feedback
        if hasattr(feedback, 'distance_remaining'):
            self.get_logger().info(
                f"[{robot_id}] Navigation progress: {feedback.distance_remaining:.2f}m remaining"
            )

    def _nav_response_callback(self, robot_id: str, future):
        goal_handle = future.result()
        if not goal_handle.accepted:
            self.get_logger().warn(f"[{robot_id}] Navigation goal was rejected")
            return

        self.get_logger().info(f"[{robot_id}] Navigation goal accepted")

        # Get the result
        result_future = goal_handle.get_result_async()
        result_future.add_done_callback(
            lambda future: self._nav_result_callback(robot_id, future)
        )

    def _nav_result_callback(self, robot_id: str, future):
        status = future.result().status

        if status == GoalStatus.STATUS_SUCCEEDED:
            self.get_logger().info(f"[{robot_id}] Navigation SUCCEEDED!")
        elif status == GoalStatus.STATUS_CANCELED:
            self.get_logger().warn(f"[{robot_id}] Navigation was CANCELED")
        elif status == GoalStatus.STATUS_ABORTED:
            self.get_logger().error(f"[{robot_id}] Navigation ABORTED (goal unreachable or failed)")
        else:
            # Provide readable status name for other states
            status_name = self._status_name(status)
            self.get_logger().warn(f"[{robot_id}] Navigation ended with status: {status_name} ({status})")

    def _status_name(self, status: int) -> str:
        """Map GoalStatus int to human-readable name."""
        mapping = {
            GoalStatus.STATUS_UNKNOWN: "UNKNOWN",
            GoalStatus.STATUS_ACCEPTED: "ACCEPTED",
            GoalStatus.STATUS_EXECUTING: "EXECUTING",
            GoalStatus.STATUS_CANCELING: "CANCELING",
            GoalStatus.STATUS_SUCCEEDED: "SUCCEEDED",
            GoalStatus.STATUS_CANCELED: "CANCELED",
            GoalStatus.STATUS_ABORTED: "ABORTED",
        }
        return mapping.get(status, str(status))

    def send_trajectory(self, robot_id: str, waypoints: list[dict]) -> bool:
        try:
            msg = String()
            msg.data = json.dumps({
                "target": robot_id,
                "command": "FOLLOW_TRAJECTORY",
                "waypoints": waypoints
            })
            self.publisher.publish(msg)
            self.get_logger().info(f"Published trajectory with {len(waypoints)} waypoints to {robot_id}")
            return True
        except Exception as e:
            self.get_logger().error(f"Failed to send trajectory: {e}")
            return False

    def set_start_position(self, robot_id: str, x: float, y: float, theta: float = 0.0):
        """Store the start position for a robot"""
        self.start_positions[robot_id] = {"x": x, "y": y, "theta": theta}
        self.get_logger().info(f"Stored start position for {robot_id}: x={x:.3f}, y={y:.3f}, theta={theta:.3f}")

    def get_start_position(self, robot_id: str) -> dict | None:
        """Get the start position for a robot"""
        return self.start_positions.get(robot_id)

    def publish_geofence_command(self, robot_id: str, command: str):
        try:
            # Create publisher for this robot if it doesn't exist
            topic_name = f"/{robot_id}/geofence_cmd"
            if robot_id not in self.geofence_publishers:
                self.geofence_publishers[robot_id] = self.create_publisher(
                    String, topic_name, 10
                )
                self.get_logger().info(f"Created geofence publisher for {topic_name}")
            
            # Publish the command
            msg = String()
            msg.data = command
            self.geofence_publishers[robot_id].publish(msg)
            self.get_logger().info(f"Published geofence command to {topic_name}: {command}")
            
        except Exception as e:
            self.get_logger().error(f"Failed to publish geofence command to {robot_id}: {e}")
