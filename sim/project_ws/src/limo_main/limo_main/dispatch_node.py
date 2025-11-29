import json
from typing import Optional
import rclpy
from rclpy.node import Node
from std_msgs.msg import String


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
        # Create subscriptions
        self.subscription = self.create_subscription(
            String, '/commands', self.command_callback, 10
        )
        self.done_sub = self.create_subscription(
            String, 'done', self.on_done, 10
        )
        # Create publishers for commands
        self.identify_pub = self.create_publisher(String, 'identify', 10)
        self.start_mission_pub = self.create_publisher(String, 'start_mission', 10)
        self.stop_mission_pub = self.create_publisher(String, 'stop_mission', 10)
        self.trajectory_pub = self.create_publisher(String, 'follow_trajectory', 10)
        self.convert_map_pub = self.create_publisher(String, 'convert_map', 10)
        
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
        msg = String()
        msg.data = json.dumps({"robot_id": self.robot_id, "state": self.state})
        self.status_pub.publish(msg)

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
                self._handle_convertMapGoal(x, y, angle)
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

    def _handle_convertMapGoal(self, x: float, y: float, angle: float) -> None:
        self.get_logger().info(f"[{self.robot_id}] Sending goal pose: x={x}, y={y}, angle={angle}")
        self.convert_map_pub.publish(String(data=json.dumps({"x": x, "y": y, "angle": angle})))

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
