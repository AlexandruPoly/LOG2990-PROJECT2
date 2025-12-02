import json
import math
from typing import Optional
import rclpy
from rclpy.node import Node
from std_msgs.msg import String
from tf2_ros import Buffer, TransformListener, LookupException, ConnectivityException, ExtrapolationException
from geometry_msgs.msg import PoseStamped
from nav_msgs.msg import OccupancyGrid

class RobotState:
    """Robot state definitions"""
    WAITING = 'waiting'
    IDENTIFYING = 'identification'
    IN_MISSION = 'in_mission'
    STOPPED = 'stopped'


class RobotCommand:
    """Robot command definitions"""
    IDENTIFY = 'IDENTIFY'
    START_MISSION = 'START_MISSION'
    STOP_MISSION = 'STOP_MISSION'
    SEND_GOAL_POSE = 'SEND_GOAL_POSE'
    FOLLOW_TRAJECTORY = 'FOLLOW_TRAJECTORY'
    CONVERT_MAP_GOAL = 'CONVERT_MAP_GOAL'
    GO_TO_ROBOT = 'GO_TO_ROBOT'
    RETURN_HOME = 'RETURN_HOME'

# MACHINE À ÉTATS (Mermaid)
# -----------------------------------------------------------------------------
# ```mermaid
# stateDiagram-v2
#     [*] --> En_attente
#
#     En_attente --> Identification : ID
#     Identification --> En_attente : IDf
#
#     En_attente --> En_mission : DM
#     En_mission --> En_attente : AM
#
#     %% Transitions non utilisées pour l’instant
#     En_mission --> Retour_base : RB
#     Retour_base --> En_attente : RBf
# ```
# -----------------------------------------------------------------------------


class DispatchNode(Node):

    VALID_TRANSITIONS = {
        RobotState.WAITING: [RobotState.IDENTIFYING, RobotState.IN_MISSION],
        RobotState.IDENTIFYING: [RobotState.WAITING],
        RobotState.IN_MISSION: [RobotState.WAITING, RobotState.STOPPED],
        RobotState.STOPPED: [RobotState.WAITING]
    }

    def __init__(self):
        """Initialize the Dispatch Node"""
        super().__init__('dispatch_node')
        # Get robot ID from parameter or namespace
        self.robot_id = self._initialize_robot_id()

        self.tf_buffer = Buffer()
        self.tf_listener = TransformListener(self.tf_buffer, self)
        
        # Create subscriptions
        self.subscription = self.create_subscription(
            String, '/commands', self.command_callback, 10
        )
        self.done_sub = self.create_subscription(
            String, 'done', self.on_done, 10
        )

        self.map_sub = self.create_subscription(OccupancyGrid, '/map', self.map_callback, 10)
        self.local_map_sub = self.create_subscription(OccupancyGrid, 'map', self.local_map_callback, 10)
        
        self.merged_map_origin = None
        self.local_map_origin = None
        self.local_map_frame = None
        
        # Create publishers for commands
        self.identify_pub = self.create_publisher(String, 'identify', 10)
        self.start_mission_pub = self.create_publisher(String, 'start_mission', 10)
        self.stop_mission_pub = self.create_publisher(String, 'stop_mission', 10)
        self.trajectory_pub = self.create_publisher(String, 'follow_trajectory', 10)
        self.convert_map_pub = self.create_publisher(String, 'convert_map', 10)
        self.p2p_pub = self.create_publisher(String, 'go_to_robot', 10)
        self.return_home_pub = self.create_publisher(String, 'return_home', 10)
        
        # Create publisher for status updates
        self.status_pub = self.create_publisher(String, '/fleet/status', 10)
        # Create publisher for user messages
        self.message_pub = self.create_publisher(String, '/fleet/messages', 10)
        # Initialize state
        self.state = RobotState.WAITING
        # Timer to publish status every second
        self.timer = self.create_timer(1.0, self.timer_callback)
        self.get_logger().info(
            f"[{self.robot_id}] DispatchNode ready (ns={self.get_namespace()}, state={self.state})"
        )
        self.publish_state(self.state)

    def _initialize_robot_id(self) -> str:
        self.declare_parameter('robot_id', '')
        rid = self.get_parameter('robot_id').get_parameter_value().string_value
        if not rid:
            ns = self.get_namespace().strip('/')
            rid = ns if ns else 'default'
        return rid

    def _is_valid_transition(self, new_state: str) -> bool:
        return new_state in self.VALID_TRANSITIONS.get(self.state, [])
    
    def publish_state(self, state: str) -> None:
        # Validate transition (but allow initial state setting)
        if self.state != state and not self._is_valid_transition(state):
            self.get_logger().warn(
                f"[{self.robot_id}] Invalid state transition: {self.state} → {state}"
            )
            return
        self.state = state
        msg = String()
        msg.data = json.dumps({"robot_id": self.robot_id, "state": state})
        self.status_pub.publish(msg)
        self.get_logger().info(f"[{self.robot_id}] state → {state}")

    def timer_callback(self) -> None:
        """Called every second - update simulated battery and publish status"""
        # # Simulate battery drain
        # self._update_simulated_battery()
        
        # # Check for low battery
        # # self._check_low_battery()
        
        # # Publish status
        # msg = String()
        # msg.data = json.dumps({"robot_id": self.robot_id, "state": self.state})
        # self.status_pub.publish(msg)

    def map_callback(self, msg):
        # Allow updating the merged map origin if it changes significantly
        if self.merged_map_origin is None:
            self.merged_map_origin = msg.info.origin
            self.merged_map_frame = msg.header.frame_id
            msg_str = (
                f"\n\033[1;32m{'='*60}\n"
                f"MERGED MAP ORIGIN RECEIVED\n"
                f"Frame: {self.merged_map_frame}\n"
                f"x: {self.merged_map_origin.position.x}\n"
                f"y: {self.merged_map_origin.position.y}\n"
                f"{'='*60}\033[0m"
            )
            self.get_logger().info(msg_str)
        else:
            # Check if origin has changed significantly (threshold: 0.1m)
            dx = abs(msg.info.origin.position.x - self.merged_map_origin.position.x)
            dy = abs(msg.info.origin.position.y - self.merged_map_origin.position.y)
            if dx > 0.1 or dy > 0.1:
                self.merged_map_origin = msg.info.origin
                self.merged_map_frame = msg.header.frame_id
                msg_str = (
                    f"\n\033[1;32m{'='*60}\n"
                    f"MERGED MAP ORIGIN UPDATED\n"
                    f"Frame: {self.merged_map_frame}\n"
                    f"x: {self.merged_map_origin.position.x}\n"
                    f"y: {self.merged_map_origin.position.y}\n"
                    f"{'='*60}\033[0m"
                )
                self.get_logger().info(msg_str)

    def local_map_callback(self, msg):
        if self.local_map_origin is None:
            self.local_map_origin = msg.info.origin
            self.local_map_frame = msg.header.frame_id
            # ANSI escape codes: \033[1;36m is Bold Cyan, \033[0m is Reset
            msg_str = (
                f"\n\033[1;36m{'='*60}\n"
                f"LOCAL MAP ORIGIN RECEIVED\n"
                f"Frame: {self.local_map_frame}\n"
                f"x: {self.local_map_origin.position.x}\n"
                f"y: {self.local_map_origin.position.y}\n"
                f"{'='*60}\033[0m"
            )
            self.get_logger().info(msg_str)

    def convert_map_callback(self, x, y, angle):
        self.get_logger().info(f'Received convert_map request: x={x}, y={y}, angle={angle}')
        
        if self.local_map_frame is None:
            self.get_logger().warn('Local map frame not yet received, cannot convert.')
            return
        
        if self.merged_map_origin is None or self.merged_map_frame is None:
            self.get_logger().warn('Merged map origin not yet received, cannot convert.')
            return

        # Create PoseStamped in the merged map frame (world or map)
        pose = PoseStamped()
        pose.header.stamp = self.get_clock().now().to_msg()
        pose.header.frame_id = self.merged_map_frame  # Use the actual merged map frame
        pose.pose.position.x = x
        pose.pose.position.y = y
        
        # Convert angle to quaternion
        pose.pose.orientation.w = math.cos(angle / 2.0)
        pose.pose.orientation.z = math.sin(angle / 2.0)
        
        self.convert_and_publish(pose, self.local_map_frame, self.local_map_origin)
        
    # PROBABLEMENT VA FALLOIR CHANGER LE NOM DE LA FONCTION
    def convert_and_publish(self, pose, target_frame, local_origin=None):
        try:
            t_forward = self.tf_buffer.lookup_transform(pose.header.frame_id, target_frame, rclpy.time.Time())
            
            tx = t_forward.transform.translation.x
            ty = t_forward.transform.translation.y
            
            q = t_forward.transform.rotation
            theta = math.atan2(2.0 * (q.w * q.z + q.x * q.y), 1.0 - 2.0 * (q.y * q.y + q.z * q.z))
            
            self.get_logger().info(f'Forward Transform ({target_frame} -> {pose.header.frame_id}): tx={tx:.2f}, ty={ty:.2f}, theta={theta:.2f}')
            
            px = pose.pose.position.x
            py = pose.pose.position.y
            
            if self.merged_map_origin:
                self.get_logger().info(f"Subtracting Merged Origin ({self.merged_map_origin.position.x:.2f}, {self.merged_map_origin.position.y:.2f})")
                px -= self.merged_map_origin.position.x
                py -= self.merged_map_origin.position.y
            
            dx = px - tx
            dy = py - ty
            
            new_x = math.cos(theta) * dx + math.sin(theta) * dy
            new_y = -math.sin(theta) * dx + math.cos(theta) * dy
            
            pq = pose.pose.orientation
            ptheta = math.atan2(2.0 * (pq.w * pq.z + pq.x * pq.y), 1.0 - 2.0 * (pq.y * pq.y + pq.z * pq.z))
            new_theta = ptheta - theta

            if local_origin:
                self.get_logger().info(f"Adding Local Origin ({local_origin.position.x:.2f}, {local_origin.position.y:.2f})")
                new_x += local_origin.position.x
                new_y += local_origin.position.y
            
            msg_str = (
                f"\n\033[1;32m{'='*60}\n"
                f"Calculated {target_frame}:\n"
                f"x: {new_x:.2f}\n"
                f"y: {new_y:.2f}\n"
                f"yaw: {new_theta:.2f}\n"
                f"{'='*60}\033[0m"
            )

            self.get_logger().info(msg_str)

        except (LookupException, ConnectivityException, ExtrapolationException) as e:
            self.get_logger().error(f'Transform error: {e}')

    def command_callback(self, msg: String) -> None:
        try:
            data = json.loads(msg.data)
            target = data.get('target', '')
            command = data.get('command', '')
            if not target or not command:
                self.get_logger().warn("Received command with missing target or command")
                return
            # Check if command is for this robot
            if target not in ('all', self.robot_id):
                return
            self.get_logger().info(f"[{self.robot_id}] Executing {command}")
            # Route command to appropriate handler
            if command == RobotCommand.IDENTIFY:
                self._handle_identify()
            elif command == RobotCommand.START_MISSION:
                self._handle_start_mission()
            elif command == RobotCommand.STOP_MISSION:
                self._handle_stop_mission()
            elif command == RobotCommand.SEND_GOAL_POSE:
                x = data.get('x', 0.0)
                y = data.get('y', 0.0)
                theta = data.get('theta', 0.0)
                self._handle_sendGoalPose(x, y, theta)
            elif command == RobotCommand.FOLLOW_TRAJECTORY:
                waypoints = data.get('waypoints', [])
                self._handle_follow_trajectory(waypoints)
            elif command == RobotCommand.CONVERT_MAP_GOAL:
                x = data.get('x', 0.0)
                y = data.get('y', 0.0)
                angle = data.get('angle', 0.0)
                self.convert_map_callback(x, y, angle)
            elif command == RobotCommand.GO_TO_ROBOT:
                target_robot = data.get('target_robot', '')
                offset_x = data.get('offset_x', -0.5)
                offset_y = data.get('offset_y', 0.0)
                self._handle_go_to_robot(target_robot, offset_x, offset_y)
            elif command == RobotCommand.RETURN_HOME:
                self._handle_return_home()
            else:
                self.get_logger().warn(f"Unknown command: {command}") 
        except json.JSONDecodeError as e:
            self.get_logger().error(f"Failed to parse command JSON: {e}")
        except Exception as e:
            self.get_logger().error(f"Unexpected error handling command: {e}")
    
    def _handle_identify(self) -> None:
        self.identify_pub.publish(String(data='start'))
        self.publish_state(RobotState.IDENTIFYING)
        self.get_logger().info(f"[{self.robot_id}] Started identification")
    
    def _handle_start_mission(self) -> None:
        self.start_mission_pub.publish(String(data='start'))
        self.publish_state(RobotState.IN_MISSION)
        self.get_logger().info(f"[{self.robot_id}] Started mission")
    
    def _handle_stop_mission(self) -> None:
        self.stop_mission_pub.publish(String(data='stop'))
        self.publish_state(RobotState.STOPPED)
        self.get_logger().info(f"[{self.robot_id}] Stopped mission")
    
    def _handle_sendGoalPose(self, x: float, y: float, theta: float) -> None:
        # Placeholder for future implementation
        self.get_logger().info(f"[{self.robot_id}] Received goal pose: x={x}, y={y}, theta={theta}")
        self.publish_state(RobotState.IN_MISSION)

    def _handle_follow_trajectory(self, waypoints: list) -> None:
        """Handle trajectory following command"""
        self.get_logger().info(f"[{self.robot_id}] Received trajectory with {len(waypoints)} waypoints")
        # Publish waypoints to trajectory follower node
        msg = String()
        msg.data = json.dumps(waypoints)
        self.trajectory_pub.publish(msg)
        self.publish_state(RobotState.IN_MISSION)
        self.get_logger().info(f"[{self.robot_id}] Started trajectory following")

    def _handle_go_to_robot(self, target_robot: str, offset_x: float = -0.5, offset_y: float = 0.0) -> None:
        """Handle P2P navigation to another robot's position"""
        if not target_robot:
            self.get_logger().warn(f"[{self.robot_id}] GO_TO_ROBOT: No target_robot specified")
            return
        
        self.get_logger().info(
            f"[{self.robot_id}] Navigating to robot '{target_robot}' "
            f"(offset: x={offset_x:.2f}, y={offset_y:.2f})"
        )
        
        # Publish command to P2P node
        msg = String()
        msg.data = json.dumps({
            'target_robot': target_robot,
            'offset_x': offset_x,
            'offset_y': offset_y
        })
        self.p2p_pub.publish(msg)
        self.publish_state(RobotState.IN_MISSION)
        self.get_logger().info(f"[{self.robot_id}] Started P2P navigation to {target_robot}")

    def _handle_return_home(self) -> None:
        """Handle return to home (0,0) command"""
        self.get_logger().info(f"[{self.robot_id}] Returning to home position")
        self.return_home_pub.publish(String(data='start'))
        self.publish_state(RobotState.IN_MISSION)

    def on_done(self, msg: String) -> None:
        """Handle trajectory completion/failure"""
        try:
            data = json.loads(msg.data)
            event = data.get('event', 'trajectory_done')
            success = data.get('success', True)
            reason = data.get('reason', 'completed')
            
            if success:
                self.get_logger().info(f"[{self.robot_id}] Trajectory completed successfully")
            else:
                self.get_logger().warn(f"[{self.robot_id}] Trajectory failed: {reason}")
                
                # Publish user message for failed trajectory
                if reason in ['aborted', 'missed_waypoints']:
                    user_msg = String()
                    message_data = {
                        'robot_id': self.robot_id,
                        'type': 'trajectory_blocked',
                        'content': f'Le robot {self.robot_id} n\'a pas pu terminer sa trajectoire (obstacle détecté). Veuillez définir une nouvelle trajectoire.'
                    }
                    user_msg.data = json.dumps(message_data)
                    self.message_pub.publish(user_msg)
                    self.get_logger().info(f"[{self.robot_id}] Published trajectory failure message to user")
            
            self.publish_state(RobotState.WAITING)
            
        except json.JSONDecodeError:
            # Backward compatibility: old format was just a string
            self.get_logger().info(f"[{self.robot_id}] Action completed (legacy format)")
            self.publish_state(RobotState.WAITING)
        except Exception as e:
            self.get_logger().error(f"[{self.robot_id}] Error handling done message: {e}")
            self.publish_state(RobotState.WAITING)


def main(args: Optional[list] = None) -> None:
    rclpy.init(args=args)
    node = DispatchNode()
    try:
        rclpy.spin(node)
    except KeyboardInterrupt:
        node.get_logger().info("Shutting down dispatch node...")
    finally:
        node.destroy_node()
        rclpy.shutdown()


if __name__ == '__main__':
    main()
