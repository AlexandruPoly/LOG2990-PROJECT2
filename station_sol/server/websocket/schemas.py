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
    data: List[List[int]]


class WsRobotPose(BaseModel):
    robot: str
    x: float
    y: float
    yaw: float


class WsMessage(BaseModel):
    type: Literal["info", "warning", "error"]
    content: str


class RobotState(str, Enum):
    Waiting = 'waiting'
    InMission = 'in_mission'
    Stopped = 'stopped'
    Identification = 'identification'
    InAction = 'in_action'


class WsRobotStatus(BaseModel):
    robot_id: str
    state: RobotState
    battery_voltage: float | None = None


class WsRobot(BaseModel):
    robot_id: str
    name: str
    distance_traveled: float
    mission_id: int | None
    pose: dict
    state: RobotState
    battery_level: float
    trajectory: List[dict]
