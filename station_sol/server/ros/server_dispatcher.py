import asyncio
import json
import math
import os
import sys
from pathlib import Path
from typing import Optional

from rclpy.node import Node
from rclpy.action import ActionClient
from rclpy.time import Time
import rclpy.duration
from std_msgs.msg import String
from tf2_ros import Buffer, TransformListener, LookupException, ConnectivityException, ExtrapolationException
try:  # pragma: no cover
    from nav2_msgs.action import NavigateToPose
except ImportError:  # pragma: no cover
    NavigateToPose = None
from action_msgs.msg import GoalStatus

from websocket.manager_ws import manager, Channel


_LIMO_IMPORT_ERROR: Optional[ImportError] = None


def _ros_install_root() -> Path:
    ros_distro = os.environ.get("ROS_DISTRO", "humble")
    override = os.environ.get("ROS_ROOT_OVERRIDE")
    return Path(override or f"/opt/ros/{ros_distro}")


def _append_unique_sys_path(path: Path) -> None:
    if path.is_dir():
        path_str = str(path)
        if path_str not in sys.path:
            sys.path.append(path_str)


def _extend_sys_path_with_ws_packages() -> None:
    ws_root = Path(os.environ.get("ROS_WS_INSTALL", "/ws/install"))
    if not ws_root.exists():
        return

    py_dir = f"python{sys.version_info.major}.{sys.version_info.minor}"
    for pattern in (f"*/local/lib/{py_dir}/dist-packages", f"*/lib/{py_dir}/site-packages"):
        for candidate in ws_root.glob(pattern):
            _append_unique_sys_path(candidate)


def _extend_sys_path_with_ros_packages() -> None:
    ros_root = _ros_install_root()
    if not ros_root.exists():
        return

    py_dir = f"python{sys.version_info.major}.{sys.version_info.minor}"
    for candidate in (
        ros_root / "local" / "lib" / py_dir / "dist-packages",
        ros_root / "lib" / py_dir / "site-packages",
    ):
        _append_unique_sys_path(candidate)


def _extend_ld_library_path() -> None:
    ws_root = Path(os.environ.get("ROS_WS_INSTALL", "/ws/install"))
    lib_candidates = []
    if ws_root.exists():
        lib_candidates.extend(ws_root.glob("*/lib"))
    ros_lib = _ros_install_root() / "lib"
    lib_candidates.append(ros_lib)

    existing = [p for p in os.environ.get("LD_LIBRARY_PATH", "").split(":") if p]
    updated = False
    for candidate in lib_candidates:
        if candidate.is_dir():
            candidate_str = str(candidate)
            if candidate_str not in existing:
                existing.insert(0, candidate_str)
                updated = True

    if updated:
        os.environ["LD_LIBRARY_PATH"] = ":".join(existing)


def _prepare_ros_environment() -> None:
    _extend_sys_path_with_ws_packages()
    _extend_sys_path_with_ros_packages()
    _extend_ld_library_path()


_prepare_ros_environment()

try:  # pragma: no cover - optional dependency
    from limo_msgs.msg import LimoStatus  # type: ignore
except ImportError as exc:
    LimoStatus = None
    _LIMO_IMPORT_ERROR = exc


def _ensure_limo_status_import() -> bool:
    """Attempt to import LimoStatus dynamically if it was missing at startup."""
    global LimoStatus, _LIMO_IMPORT_ERROR  # type: ignore[name-defined]
    if LimoStatus is not None:
        return True

    _prepare_ros_environment()

    try:  # pragma: no cover - import guard
        from limo_msgs.msg import LimoStatus as _Msg  # type: ignore

        LimoStatus = _Msg
        _LIMO_IMPORT_ERROR = None
        return True
    except ImportError as exc:  # pragma: no cover - optional dependency
        _LIMO_IMPORT_ERROR = exc
        return False


class ServerDispatcher(Node):
    def __init__(self):
        super().__init__('server_dispatcher')
        self._loop: Optional[asyncio.AbstractEventLoop] = None
        
        # TF pour transformer world -> robot frame
        self.tf_buffer = Buffer()
        self.tf_listener = TransformListener(self.tf_buffer, self)
        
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
        self.robot_batteries = {}
        self.battery_subscriptions = {}
        self._battery_warned = False
        self._battery_ready_logged = False
        
        # Geofence command publishers for each robot
        self.geofence_publishers = {}

    def _world_to_robot_frame(self, robot_id: str, x: float, y: float, theta: float) -> tuple:
        """Transforme des coordonnées de world vers le frame local du robot."""
        target_frame = f"{robot_id}/map"
        source_frame = "world"
        
        try:
            tf = self.tf_buffer.lookup_transform(
                target_frame,
                source_frame,
                Time(),
                timeout=rclpy.duration.Duration(seconds=0.5)
            )
            
            tx = tf.transform.translation.x
            ty = tf.transform.translation.y
            
            q = tf.transform.rotation
            tf_yaw = math.atan2(2.0 * (q.w * q.z + q.x * q.y), 1.0 - 2.0 * (q.y * q.y + q.z * q.z))
            
            # Apply inverse transformation
            new_x = math.cos(tf_yaw) * x - math.sin(tf_yaw) * y + tx
            new_y = math.sin(tf_yaw) * x + math.cos(tf_yaw) * y + ty
            new_theta = theta + tf_yaw
            
            self.get_logger().info(f"Transformed ({x:.2f}, {y:.2f}) world -> ({new_x:.2f}, {new_y:.2f}) {target_frame}")
            return (new_x, new_y, new_theta)
            
        except (LookupException, ConnectivityException, ExtrapolationException) as e:
            self.get_logger().warn(f"TF {source_frame} -> {target_frame} failed: {e}, using original coords")
            return (x, y, theta)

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

            self._ensure_battery_subscription(rid)

            # Compose payload for broadcast
            payload = {"robot_id": rid, "state": state}
            battery = self.robot_batteries.get(rid)
            if battery is not None:
                payload["battery_voltage"] = battery

            loop = asyncio.get_running_loop()
            loop.create_task(manager.broadcast(Channel.ROBOTS, payload))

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

    def _ensure_battery_subscription(self, robot_id: str):
        if (not robot_id) or robot_id == 'unknown' or robot_id in self.battery_subscriptions:
            return

        if LimoStatus is None and not _ensure_limo_status_import():
            if not self._battery_warned:
                detail = f" ({_LIMO_IMPORT_ERROR})" if _LIMO_IMPORT_ERROR else ""
                self.get_logger().warn(
                    "limo_msgs not available; battery telemetry disabled. Ensure /ws/install is mounted or install limo_msgs." + detail
                )
                self._battery_warned = True
            return

        if not self._battery_ready_logged:
            self.get_logger().info("limo_msgs detected; battery telemetry enabled.")
            self._battery_ready_logged = True

        topic = f"/{robot_id}/limo_status"
        try:
            self.battery_subscriptions[robot_id] = self.create_subscription(
                LimoStatus,
                topic,
                lambda msg, rid=robot_id: self._battery_callback(rid, msg),
                10,
            )
            self.get_logger().info(f"Subscribed to battery topic {topic}")
        except Exception as exc:  # pragma: no cover - defensive guard
            self.get_logger().error(f"Failed to subscribe to battery topic {topic}: {exc}")
            self.battery_subscriptions.pop(robot_id, None)

    def _battery_callback(self, robot_id: str, msg):
        if hasattr(msg, 'battery_voltage'):
            self.robot_batteries[robot_id] = float(getattr(msg, 'battery_voltage', 0.0))
            self._push_robot_state(robot_id)

    def _push_robot_state(self, robot_id: str):
        state = self.robot_states.get(robot_id)
        if not state:
            return

        payload = {"robot_id": robot_id, "state": state}
        battery = self.robot_batteries.get(robot_id)
        if battery is not None:
            payload["battery_voltage"] = battery

        try:
            if self._loop is None or self._loop.is_closed():
                self._loop = asyncio.get_running_loop()
            asyncio.run_coroutine_threadsafe(manager.broadcast(channel=Channel.ROBOTS, payload=payload), self._loop)
        except RuntimeError:
            # No running loop yet; will send when next status update occurs
            pass

    def publish_goal_pose(self, robot_id: str, x: float, y: float, theta: float, from_world: bool = True) -> bool:
        try:
            # Transform from world to robot's local frame if needed
            if from_world:
                x, y, theta = self._world_to_robot_frame(robot_id, x, y, theta)
            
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
            # Throttle logging to once every 30 seconds per robot
            if not hasattr(self, '_last_nav_feedback_log'):
                self._last_nav_feedback_log = {}
            
            import time
            now = time.time()
            last_log = self._last_nav_feedback_log.get(robot_id, 0)
            
            if now - last_log >= 30.0:
                self.get_logger().info(
                    f"[{robot_id}] Navigation progress: {feedback.distance_remaining:.2f}m remaining"
                )
                self._last_nav_feedback_log[robot_id] = now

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
