import asyncio
import math
from typing import Dict, Optional
from websocket.manager_ws import manager, Channel
from websocket.schemas import RobotState


class Robot:
    """Represents a single robot's state."""

    def __init__(self, robot_id: str, name: str):
        self.robot_id = robot_id
        self.name = name
        self.distance_traveled: float = 0.0
        self.mission_id: Optional[int] = None
        self.start_position: Optional[dict] = None
        self.pose: dict = {"x": 0.0, "y": 0.0, "yaw": 0.0}
        self.local_pose: dict = {"x_local": 0.0, "y_local": 0.0}
        self.state: RobotState = RobotState.WAITING
        self.battery_level: float = 1.0
        self.trajectory: list = []

    def update_pose(self, x: float, y: float, x_local: float, y_local: float, theta: float) -> None:
        # Compute distance using world coordinates, guard against None/NaN
        prev_x = self.local_pose.get("x_local", 0.0) if isinstance(self.local_pose, dict) else 0.0
        prev_y = self.local_pose.get("y_local", 0.0) if isinstance(self.local_pose, dict) else 0.0

        dx = (x_local - prev_x) if x_local is not None else 0.0
        dy = (y_local - prev_y) if y_local is not None else 0.0
        self.distance_traveled += math.hypot(dx, dy)
        # try:
        #     if math.isfinite(dx) and math.isfinite(dy):
        #         self.distance_traveled += math.hypot(dx, dy)
        # except Exception:
        #     # If values are not numeric, skip increment
        #     pass

        self.pose = {"x": float(x), "y": float(y), "yaw": float(theta)}
        self.local_pose = {"x_local": float(x_local), "y_local": float(y_local)}

    def update_start_position(self, x: float, y: float, theta: float) -> None:
        self.start_position = {"x": x, "y": y, "theta": theta}

    def set_state(self, state: RobotState) -> None:
        self.state = state
        self.send_ws_update()

    def set_battery(self, level: float) -> None:
        self.battery_level = level
        self.send_ws_update()
    
    def send_ws_update(self) -> None:
        payload = {
            "robot_id": self.robot_id,
            "name": self.name,
            "distance_traveled": self.distance_traveled,
            "mission_id": self.mission_id,
            "pose": self.pose,
            "state": self.state,
            "battery_level": self.battery_level,
            "trajectory": self.trajectory
        }

        loop = asyncio.get_running_loop()
        loop.create_task(manager.broadcast(Channel.ROBOTS, payload))

    def reset(self) -> None:
        self.distance_traveled = 0.0
        self.start_position = None
        self.pose = {"x": 0.0, "y": 0.0, "yaw": 0.0}
        self.state = RobotState.WAITING
        self.battery_level = 1.0
        self.trajectory = []
        self.send_ws_update()


class RobotManager:
    """Manages multiple Robot instances and provides update-by-id helpers."""
    def __init__(self):
        self.robots: Dict[str, Robot] = {}
        self.mission_id: Optional[int] = None

    def add_robot(self, robot: Robot) -> None:
        self.robots[robot.robot_id] = robot

    def get(self, robot_id: str) -> Optional[Robot]:
        return self.robots.get(robot_id)

    def update_pose(self, robot_id: str, x: float, y: float,x_local: float, y_local: float, theta: float) -> bool:
        r = self.get(robot_id)
        if not r:
            return False
        r.update_pose(x, y,x_local, y_local, theta)
        r.send_ws_update()
        return True

    def update_start_position(self, robot_id: str, x: float, y: float, theta: float) -> bool:
        r = self.get(robot_id)
        if not r:
            return False
        r.update_start_position(x, y, theta)
        return True

    def set_state(self, robot_id: str, state: str | RobotState) -> bool:
        r = self.get(robot_id)
        if not r:
            return False
        
        # Convert string to RobotState if needed
        if isinstance(state, str):
            try:
                # Try to match by value
                state = RobotState(state.lower())
            except ValueError:
                # Fallback to unknown if invalid
                state = RobotState.UNKOWN
                
        r.set_state(state)
        return True

    def set_battery(self, robot_id: str, level: float) -> bool:
        r = self.get(robot_id)
        if not r:
            return False
        r.set_battery(level)
        return True

    def list_robot_ids(self) -> list:
        return list(self.robots.keys())

    def set_mission(self, mission_id: int | None) -> None:
        self.mission_id = mission_id
        for robot in self.robots.values():
            robot.mission_id = mission_id
            robot.reset()

    def get_distance_traveled(self) -> float:
        return sum(robot.distance_traveled for robot in self.robots.values())
