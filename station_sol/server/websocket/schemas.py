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


class WsRobotStatus(BaseModel):
    robot_id: str
    state: str


class WsRobotPose(BaseModel):
    robot: str
    x: float
    y: float
    yaw: float


class WsMessage(BaseModel):
    type: Literal["info", "warning", "error", "trajectory_blocked"]
    content: str
