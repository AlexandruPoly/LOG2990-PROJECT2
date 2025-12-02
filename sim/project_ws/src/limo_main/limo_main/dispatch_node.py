import json
import math
from typing import Optional
import rclpy
from rclpy.node import Node
from std_msgs.msg import String
from tf2_ros import Buffer, TransformListener, LookupException, ConnectivityException, ExtrapolationException
from geometry_msgs.msg import PoseStamped
from nav_msgs.msg import OccupancyGrid
from limo_msgs.msg import LimoStatus


class RobotState:
    """Robot state definitions based on state machine diagram"""
    WAITING = 'waiting'              # Attente
    IDENTIFYING = 'identifying'       # Identifier
    TRAJECTORY = 'trajectory'         # Trajectoire
    P2P = 'p2p'                       # P2P (Pair à Pair)
    IN_MISSION = 'in_mission'         # Mission
    RETURNING_TO_BASE = 'returning'   # Retour Base
    STOPPED = 'stopped'               # Arrêté


class RobotCommand:
    """Robot command definitions"""
    IDENTIFY = 'IDENTIFY'                    # Id: Attente → Identifier
    START_MISSION = 'START_MISSION'          # DM: Attente → Mission
    STOP_MISSION = 'STOP_MISSION'            # AM: Mission → Attente
    FOLLOW_TRAJECTORY = 'FOLLOW_TRAJECTORY'  # DT: Attente → Trajectoire
    START_P2P = 'START_P2P'                  # DP2P: Attente → P2P
    RETURN_TO_BASE = 'RETURN_TO_BASE'        # RB: Mission → Retour Base
    SEND_GOAL_POSE = 'SEND_GOAL_POSE'
    CONVERT_MAP_GOAL = 'CONVERT_MAP_GOAL'
    GO_TO_ROBOT = 'GO_TO_ROBOT'
    RETURN_HOME = 'RETURN_HOME'


# MACHINE À ÉTATS
# -----------------------------------------------------------------------------
#                              ┌──────────────────────────────────────┐
#                              │          RBf+%Bat30+                 │
#                              ▼                                      │
#     ┌─────────┐    DM    ┌─────────┐    RB    ┌─────────────┐  %Bat30-
#     │ Attente │ ───────► │ Mission │ ───────► │ Retour Base │◄──────┐
#     └─────────┘ ◄─────── └─────────┘          └─────────────┘       │
#        │  ▲        AM                               │               │
#        │  │                                    RBf+%Bat30-          │
#   Id   │  │ Idf                                     │               │
#        │  │                                         ▼               │
#        ▼  │                                    ┌─────────┐          │
#     ┌─────────────┐                            │ Arrêté  │──────────┘
#     │ Identifier  │                            └─────────┘
#     └─────────────┘
#        ▲
#        │
#     ┌───────────┐ ◄── DT ── Attente
#     │Trajectoire│ ── TF/TB ──► Attente
#     └───────────┘
#        │
#     ┌─────────┐ ◄── DP2P ── Attente (si 2 robots en attente)
#     │   P2P   │ ── P2PF ──► Attente
#     └─────────┘
#
# Notes:
# - %Bat30-: Batterie < 30% → peut déclencher Retour Base depuis n'importe quel état?
# - RBf+%Bat30+: Retour base fini + batterie > 30% → Attente
# - RBf+%Bat30-: Retour base fini + batterie < 30% → Arrêté
# - TB: Trajectoire bloquée → Attente (avec message d'erreur)
# -----------------------------------------------------------------------------

# Battery threshold for low battery warning (percentage)
LOW_BATTERY_THRESHOLD = 30.0
# Battery drain rate per second when active (in mission, trajectory, etc.)
BATTERY_DRAIN_RATE_ACTIVE = 0.05  # 0.05% per second = 3% per minute
# Battery drain rate per second when idle (waiting)
BATTERY_DRAIN_RATE_IDLE = 0.01   # 0.01% per second
# Enable automatic return to base on low battery
ENABLE_AUTO_RETURN_TO_BASE = True


class DispatchNode(Node):

    # Valid state transitions based on state machine diagram
    VALID_TRANSITIONS = {
        RobotState.WAITING: [
            RobotState.IDENTIFYING,      # Id: Attente → Identifier
            RobotState.TRAJECTORY,       # DT: Attente → Trajectoire
            RobotState.P2P,              # DP2P: Attente → P2P
            RobotState.IN_MISSION,       # DM: Attente → Mission
            RobotState.RETURNING_TO_BASE # %Bat30-: any state → Retour Base
        ],
        RobotState.IDENTIFYING: [
            RobotState.WAITING,          # Idf: Identifier → Attente
            RobotState.RETURNING_TO_BASE # %Bat30-: any state → Retour Base
        ],
        RobotState.TRAJECTORY: [
            RobotState.WAITING,          # TF/TB: Trajectoire → Attente
            RobotState.RETURNING_TO_BASE # %Bat30-: any state → Retour Base
        ],
        RobotState.P2P: [
            RobotState.WAITING,          # P2PF: P2P → Attente
            RobotState.RETURNING_TO_BASE # %Bat30-: any state → Retour Base
        ],
        RobotState.IN_MISSION: [
            RobotState.WAITING,          # AM: Mission → Attente
            RobotState.RETURNING_TO_BASE # RB or %Bat30-: Mission → Retour Base
        ],
        RobotState.RETURNING_TO_BASE: [
            RobotState.WAITING,          # RBf+%Bat30+: Retour Base → Attente
            RobotState.STOPPED           # RBf+%Bat30-: Retour Base → Arrêté
        ],
        RobotState.STOPPED: [
            RobotState.RETURNING_TO_BASE # %Bat30-: Arrêté → Retour Base (if charged)
        ]
    }

    def __init__(self):
        """Initialize the Dispatch Node"""
        super().__init__('dispatch_node')
        # Get robot ID from parameter or namespace
        self.robot_id = self._initialize_robot_id()

        self.tf_buffer = Buffer()
        self.tf_listener = TransformListener(self.tf_buffer, self)
        
        # Battery level tracking (simulated, starts at 100%)
        self.battery_level = 100.0
        self.low_battery_triggered = False
        self.last_battery_update = self.get_clock().now()
        
        # Create subscriptions
        self.subscription = self.create_subscription(
            String, '/commands', self.command_callback, 10
        )
        self.done_sub = self.create_subscription(
            String, 'done', self.on_done, 10
        )
        # Subscribe to limo_status for battery monitoring
        self.limo_status_sub = self.create_subscription(
            LimoStatus, 'limo_status', self.limo_status_callback, 10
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
    
    def publish_state(self, state: str, force: bool = False) -> None:
        """Publish state change. Use force=True to bypass transition validation (for low battery)."""
        # Validate transition (but allow initial state setting and forced transitions)
        if self.state != state and not force and not self._is_valid_transition(state):
            self.get_logger().warn(
                f"[{self.robot_id}] Invalid state transition: {self.state} → {state}"
            )
            return
        self.state = state
        msg = String()
        msg.data = json.dumps({
            "robot_id": self.robot_id, 
            "state": state,
            "battery": self.battery_level
        })
        self.status_pub.publish(msg)
        self.get_logger().info(f"[{self.robot_id}] state → {state}")

    def timer_callback(self) -> None:
        # """Called every second - update simulated battery and publish status"""
        # # Simulate battery drain
        # self._update_simulated_battery()
        
        # # Check for low battery
        # self._check_low_battery()
        
        # # Publish status
        # msg = String()
        # msg.data = json.dumps({
        #     "robot_id": self.robot_id, 
        #     "state": self.state,
        #     "battery": self.battery_level
        # })
        # self.status_pub.publish(msg)

    def _update_simulated_battery(self) -> None:
        """Simulate battery drain based on robot state"""
        # Determine drain rate based on state
        if self.state in [RobotState.IN_MISSION, RobotState.TRAJECTORY, RobotState.P2P, RobotState.RETURNING_TO_BASE]:
            drain_rate = BATTERY_DRAIN_RATE_ACTIVE
        elif self.state == RobotState.STOPPED:
            drain_rate = 0.0  # No drain when stopped
        else:
            drain_rate = BATTERY_DRAIN_RATE_IDLE
        
        # Drain battery (timer is called every 1 second)
        self.battery_level = max(0.0, self.battery_level - drain_rate)

    def _check_low_battery(self) -> None:
        """Check for low battery and trigger return to base if needed"""
        if ENABLE_AUTO_RETURN_TO_BASE and self.battery_level < LOW_BATTERY_THRESHOLD and not self.low_battery_triggered:
            if self.state not in [RobotState.RETURNING_TO_BASE, RobotState.STOPPED]:
                self.get_logger().warn(
                    f"[{self.robot_id}] Low battery ({self.battery_level:.1f}%) - triggering return to base"
                )
                self.low_battery_triggered = True
                self._handle_return_to_base()
                
                # Notify user
                user_msg = String()
                message_data = {
                    'robot_id': self.robot_id,
                    'type': 'low_battery',
                    'content': f'Le robot {self.robot_id} a une batterie faible ({self.battery_level:.1f}%) et retourne à la base.'
                }
                user_msg.data = json.dumps(message_data)
                self.message_pub.publish(user_msg)
        
        # Reset low battery flag when charged above threshold
        if self.battery_level >= LOW_BATTERY_THRESHOLD:
            self.low_battery_triggered = False

    def limo_status_callback(self, msg: LimoStatus) -> None:
        """Handle limo status updates - we ignore battery_voltage and use simulated battery instead"""
        # We don't use msg.battery_voltage anymore, battery is simulated
        pass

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

        pose = PoseStamped()
        pose.header.stamp = self.get_clock().now().to_msg()
        pose.header.frame_id = self.merged_map_frame
        pose.pose.position.x = x
        pose.pose.position.y = y
        pose.pose.orientation.w = math.cos(angle / 2.0)
        pose.pose.orientation.z = math.sin(angle / 2.0)
        
        self.convert_and_publish(pose, self.local_map_frame, self.local_map_origin)
        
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
            elif command == RobotCommand.FOLLOW_TRAJECTORY:
                waypoints = data.get('waypoints', [])
                self._handle_follow_trajectory(waypoints)
            elif command == RobotCommand.START_P2P:
                self._handle_start_p2p()
            elif command == RobotCommand.RETURN_TO_BASE:
                self._handle_return_to_base()
            elif command == RobotCommand.SEND_GOAL_POSE:
                x = data.get('x', 0.0)
                y = data.get('y', 0.0)
                theta = data.get('theta', 0.0)
                self._handle_sendGoalPose(x, y, theta)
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
    
    # =========================================================================
    # COMMAND HANDLERS - State transitions
    # =========================================================================
    
    def _handle_identify(self) -> None:
        """Id: Attente → Identifier"""
        if self.state != RobotState.WAITING:
            self.get_logger().warn(f"[{self.robot_id}] Cannot identify: not in WAITING state (current: {self.state})")
            return
        self.identify_pub.publish(String(data='start'))
        self.publish_state(RobotState.IDENTIFYING)
        self.get_logger().info(f"[{self.robot_id}] Started identification")
    
    def _handle_start_mission(self) -> None:
        """DM: Attente → Mission"""
        if self.state != RobotState.WAITING:
            self.get_logger().warn(f"[{self.robot_id}] Cannot start mission: not in WAITING state (current: {self.state})")
            return
        self.start_mission_pub.publish(String(data='start'))
        self.publish_state(RobotState.IN_MISSION)
        self.get_logger().info(f"[{self.robot_id}] Started mission")
    
    def _handle_stop_mission(self) -> None:
        """AM: Mission → Attente"""
        if self.state != RobotState.IN_MISSION:
            self.get_logger().warn(f"[{self.robot_id}] Cannot stop mission: not in IN_MISSION state (current: {self.state})")
            return
        self.stop_mission_pub.publish(String(data='stop'))
        self.publish_state(RobotState.WAITING)
        self.get_logger().info(f"[{self.robot_id}] Stopped mission, returning to waiting")

    def _handle_follow_trajectory(self, waypoints: list) -> None:
        """DT: Attente → Trajectoire"""
        if self.state != RobotState.WAITING:
            self.get_logger().warn(f"[{self.robot_id}] Cannot follow trajectory: not in WAITING state (current: {self.state})")
            return
            
        self.get_logger().info(
            f"\n\033[1;35m{'='*70}\n"
            f"[DISPATCH] TRAJECTORY RECEIVED\n"
            f"Robot: {self.robot_id}\n"
            f"Number of waypoints: {len(waypoints)}\n"
            f"Merged map origin: {self.merged_map_origin.position.x if self.merged_map_origin else 'N/A'}, "
            f"{self.merged_map_origin.position.y if self.merged_map_origin else 'N/A'}\n"
            f"Local map frame: {self.local_map_frame}\n"
            f"Local map origin: {self.local_map_origin.position.x if self.local_map_origin else 'N/A'}, "
            f"{self.local_map_origin.position.y if self.local_map_origin else 'N/A'}\n"
            f"{'='*70}\033[0m"
        )
        
        for i, wp in enumerate(waypoints):
            self.get_logger().info(
                f"\033[1;35m[DISPATCH] Waypoint {i+1}: "
                f"x={wp.get('x', 0.0):.4f}, y={wp.get('y', 0.0):.4f}, "
                f"theta={wp.get('theta', 0.0):.4f}\033[0m"
            )
        
        msg = String()
        msg.data = json.dumps(waypoints)
        self.trajectory_pub.publish(msg)
        self.publish_state(RobotState.TRAJECTORY)
        self.get_logger().info(f"\033[1;35m[DISPATCH] Published trajectory to follow_trajectory topic\033[0m")

    def _handle_start_p2p(self) -> None:
        """DP2P: Attente → P2P (seulement si les 2 robots sont en attente)"""
        if self.state != RobotState.WAITING:
            self.get_logger().warn(f"[{self.robot_id}] Cannot start P2P: not in WAITING state (current: {self.state})")
            return
        # Note: The server should validate that both robots are in WAITING state before sending this command
        self.publish_state(RobotState.P2P)
        self.get_logger().info(f"[{self.robot_id}] Started P2P mode")

    def _handle_return_to_base(self) -> None:
        """RB: Mission → Retour Base OR %Bat30-: Any state → Retour Base"""
        if self.state == RobotState.RETURNING_TO_BASE:
            self.get_logger().info(f"[{self.robot_id}] Already returning to base")
            return
        if self.state == RobotState.STOPPED:
            self.get_logger().warn(f"[{self.robot_id}] Robot is stopped (low battery), cannot return to base")
            return
            
        # Stop any ongoing mission/trajectory
        self.stop_mission_pub.publish(String(data='stop'))
        
        # Publish return to base command
        self.return_to_base_pub.publish(String(data='start'))
        self.publish_state(RobotState.RETURNING_TO_BASE, force=True)
        self.get_logger().info(f"[{self.robot_id}] Returning to base")
    
    def _handle_sendGoalPose(self, x: float, y: float, theta: float) -> None:
        """Handle goal pose command (used during mission)"""
        self.get_logger().info(f"[{self.robot_id}] Received goal pose: x={x}, y={y}, theta={theta}")
        if self.state == RobotState.WAITING:
            self.publish_state(RobotState.IN_MISSION)

    # =========================================================================
    # DONE HANDLERS - Completion events
    # =========================================================================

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
        """Handle completion events from various nodes"""
        try:
            data = json.loads(msg.data)
            event = data.get('event', 'unknown')
            success = data.get('success', True)
            reason = data.get('reason', 'completed')
            
            self.get_logger().info(f"[{self.robot_id}] Received done event: {event}, success={success}, reason={reason}")
            
            if event == 'identify_done':
                # Idf: Identifier → Attente
                self._on_identify_done(success, reason)
            elif event == 'trajectory_done':
                # TF/TB: Trajectoire → Attente
                self._on_trajectory_done(success, reason)
            elif event == 'p2p_done':
                # P2PF: P2P → Attente
                self._on_p2p_done(success, reason)
            elif event == 'return_to_base_done':
                # RBf: Retour Base → Attente or Arrêté
                self._on_return_to_base_done(success, reason)
            elif event == 'mission_done':
                # Mission completed
                self._on_mission_done(success, reason)
            else:
                # Legacy format or unknown event
                self.get_logger().info(f"[{self.robot_id}] Unknown done event: {event}")
                self.publish_state(RobotState.WAITING)
                
        except json.JSONDecodeError:
            # Backward compatibility: old format was just a string
            self.get_logger().info(f"[{self.robot_id}] Action completed (legacy format)")
            self.publish_state(RobotState.WAITING)
        except Exception as e:
            self.get_logger().error(f"[{self.robot_id}] Error handling done message: {e}")
            self.publish_state(RobotState.WAITING)

    def _on_identify_done(self, success: bool, reason: str) -> None:
        """Idf: Identifier → Attente"""
        if success:
            self.get_logger().info(f"[{self.robot_id}] Identification completed successfully")
        else:
            self.get_logger().warn(f"[{self.robot_id}] Identification failed: {reason}")
        self.publish_state(RobotState.WAITING)

    def _on_trajectory_done(self, success: bool, reason: str) -> None:
        """TF/TB: Trajectoire → Attente"""
        if success:
            self.get_logger().info(f"[{self.robot_id}] Trajectory completed successfully (TF)")
        else:
            self.get_logger().warn(f"[{self.robot_id}] Trajectory blocked/failed (TB): {reason}")
            
            # TB: Notify user about blocked trajectory
            if reason in ['aborted', 'missed_waypoints', 'blocked']:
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

    def _on_p2p_done(self, success: bool, reason: str) -> None:
        """P2PF: P2P → Attente"""
        if success:
            self.get_logger().info(f"[{self.robot_id}] P2P completed successfully")
        else:
            self.get_logger().warn(f"[{self.robot_id}] P2P failed: {reason}")
        self.publish_state(RobotState.WAITING)

    def _on_return_to_base_done(self, success: bool, reason: str) -> None:
        """RBf: Retour Base → Attente (if battery > threshold) or Arrêté (if battery <= threshold)"""
        if success:
            self.get_logger().info(f"[{self.robot_id}] Return to base completed")
            
            # Check battery level to determine next state
            if self.battery_level >= LOW_BATTERY_THRESHOLD:
                # RBf+%Bat30+: Retour Base → Attente
                self.get_logger().info(f"[{self.robot_id}] Battery OK ({self.battery_level:.1f}%) - returning to waiting")
                self.publish_state(RobotState.WAITING)
            else:
                # RBf+%Bat30-: Retour Base → Arrêté
                self.get_logger().warn(f"[{self.robot_id}] Battery low ({self.battery_level:.1f}%) - stopping robot")
                self.publish_state(RobotState.STOPPED)
                
                # Notify user
                user_msg = String()
                message_data = {
                    'robot_id': self.robot_id,
                    'type': 'robot_stopped',
                    'content': f'Le robot {self.robot_id} est arrêté (batterie faible: {self.battery_level:.1f}%). Veuillez le recharger.'
                }
                user_msg.data = json.dumps(message_data)
                self.message_pub.publish(user_msg)
        else:
            self.get_logger().error(f"[{self.robot_id}] Return to base failed: {reason}")
            self.publish_state(RobotState.STOPPED)

    def _on_mission_done(self, success: bool, reason: str) -> None:
        """Mission completed → Attente"""
        if success:
            self.get_logger().info(f"[{self.robot_id}] Mission completed successfully")
        else:
            self.get_logger().warn(f"[{self.robot_id}] Mission failed: {reason}")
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
