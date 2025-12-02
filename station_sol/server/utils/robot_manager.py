import asyncio
import os
from typing import Dict, Optional
from websocket.manager_ws import manager, Channel
from websocket.schemas import RobotState

ROBOT1_NAME = os.getenv("ROBOT_SSH_HOST_1", "limo1")
ROBOT2_NAME = os.getenv("ROBOT_SSH_HOST_2", "limo2")


class Robot:
    """Represents a single robot's state."""

    def __init__(self, robot_id: str, name: str):
        self.robot_id = robot_id
        self.name = name
        self.distance_travelled: float = 0.0
        self.mission_id: Optional[int] = None
        self.start_position: Optional[dict] = None
        self.pose: dict = {"x": 0.0, "y": 0.0, "yaw": 0.0}
        self.state: RobotState = RobotState.WAITING
        self.battery_level: float = 100.0
        self.trajectory: list = []

    def update_pose(self, x: float, y: float, theta: float) -> None:
        self.pose = {"x": x, "y": y, "yaw": theta}

    def update_start_position(self, x: float, y: float, theta: float) -> None:
        self.start_position = {"x": x, "y": y, "theta": theta}

    def update_distance(self, distance: float) -> None:
        self.distance_travelled += distance

    def set_mission(self, mission_id: int) -> None:
        self.mission_id = mission_id

    def set_state(self, state: RobotState) -> None:
        self.state = state
        self.send_ws_update()

    def set_battery(self, level: float) -> None:
        self.battery_level = level
        self.send_ws_update()

    def to_dict(self) -> dict:
        return {
            "robot_id": self.robot_id,
            "name": self.name,
            "distance_travelled": self.distance_travelled,
            "mission_id": self.mission_id,
            "start_position": self.start_position,
            "pose": self.pose,
            "state": self.state,
            "battery_level": self.battery_level,
            "is_active": self.is_active,
        }

    def __repr__(self) -> str:
        return f"Robot({self.robot_id}, {self.name}, state={self.state}, battery={self.battery_level}%)"
    
    def send_ws_update(self) -> None:
        print(f"Sending WS update for robot {self.robot_id}")
        payload = {
            "robot_id": self.robot_id,
            "name": self.name,
            "distance_traveled": self.distance_travelled,
            "mission_id": self.mission_id,
            "pose": self.pose,
            "state": self.state,
            "battery_level": self.battery_level,
            "trajectory": self.trajectory
        }

        loop = asyncio.get_running_loop()
        loop.create_task(manager.broadcast(Channel.ROBOTS, payload))


class RobotManager:
    """Manages multiple Robot instances and provides update-by-id helpers."""

    def __init__(self):
        self.robots: Dict[str, Robot] = {}

    def add_robot(self, robot: Robot) -> None:
        self.robots[robot.robot_id] = robot

    def get(self, robot_id: str) -> Optional[Robot]:
        return self.robots.get(robot_id)

    def update_pose(self, robot_id: str, x: float, y: float, theta: float) -> bool:
        r = self.get(robot_id)
        if not r:
            return False
        r.update_pose(x, y, theta)
        r.send_ws_update()
        return True

    def update_start_position(self, robot_id: str, x: float, y: float, theta: float) -> bool:
        r = self.get(robot_id)
        if not r:
            return False
        r.update_start_position(x, y, theta)
        return True

    def update_distance(self, robot_id: str, distance: float) -> bool:
        r = self.get(robot_id)
        if not r:
            return False
        r.update_distance(distance)
        return True

    def set_mission(self, robot_id: str, mission_id: int) -> bool:
        r = self.get(robot_id)
        if not r:
            return False
        r.set_mission(mission_id)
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


# Create a module-level manager and populate with two robots by default
robot_manager = RobotManager()
robot_manager.add_robot(Robot(robot_id="limo1", name=ROBOT1_NAME))
robot_manager.add_robot(Robot(robot_id="limo2", name=ROBOT2_NAME))
