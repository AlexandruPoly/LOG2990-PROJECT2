from enum import Enum
from pydantic import BaseModel
from typing import List, Literal
from datetime import datetime


class WsLogMessage(BaseModel):
    level: str
    node: str
    message: str
    timestamp: datetime


class WsMapUpdate(BaseModel):
    type: Literal["map_update"]
    robot: str
    width: int
    height: int
    resolution: float
    origin_x: float
    origin_y: float
    origin_yaw: float  # Rotation de la carte en radians
    data: List[List[int]]


class Pose(BaseModel):
    x: float
    y: float
    yaw: float


class WsMessage(BaseModel):
    type: Literal["info", "warning", "error", "trajectory_blocked"]
    content: str


class RobotState(str, Enum):
    WAITING = 'waiting'
    IDENTIFICATION = 'identification'
    IN_MISSION = 'in_mission'
    RETURNING_TO_BASE = 'returning'
    STOPPED = 'stopped'
    P2P = 'p2p'
    RETURN_HOME = 'return'
    TRAJECTORY = 'trajectory'
    UNKOWN = 'unknown'


class WsRobot(BaseModel):
    robot_id: str
    name: str
    distance_traveled: float
    mission_id: int | None
    pose: Pose
    start_pose: Pose | None
    state: RobotState
    battery_level: float
    trajectory: List[dict]
