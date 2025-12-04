from pydantic import BaseModel, field_validator
from typing import List


# --- Utilities ---


def normalize_id(v: str) -> str:
    """Validator helper to normalize robot IDs"""
    if v.lower() == "all": 
        return "all"
    return v.strip().replace("_", "").lower()


# --- Request Models ---
class MultiRobotRequest(BaseModel):
    robot_ids: List[str]

    @field_validator('robot_ids', mode='after')
    @classmethod
    def clean_ids(cls, v):
        return [normalize_id(id) for id in v]


class GoalPoseRequest(BaseModel):
    robot_id: str
    x: float
    y: float
    theta: float = 0.0
    
    @field_validator('robot_id', mode='after')
    @classmethod
    def clean_id(cls, v): 
        return normalize_id(v)


class Waypoint(BaseModel):
    x: float
    y: float
    theta: float = 0.0


class TrajectoryRequest(BaseModel):
    robot_id: str
    waypoints: List[Waypoint]
    
    @field_validator('robot_id', mode='after')
    @classmethod
    def clean_id(cls, v): 
        return normalize_id(v)


class ReturnToBaseRequest(BaseModel):
    robot_id: str
    
    @field_validator('robot_id', mode='after')
    @classmethod
    def clean_id(cls, v): 
        return normalize_id(v)


class P2PRequest(BaseModel):
    robot_ids: List[str]

    @field_validator('robot_ids', mode='after')
    @classmethod
    def clean_ids(cls, v):
        return [normalize_id(id) for id in v]
