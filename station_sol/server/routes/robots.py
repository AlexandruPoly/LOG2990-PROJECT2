from fastapi import APIRouter, Request, Depends
from pydantic import BaseModel

from database.database import get_db, add_mission_db
from models.mission import Mission
from models.robots import Robot


router = APIRouter()


class MultiRobotRequest(BaseModel):
    robot_ids: list[str]


class GoalPoseRequest(BaseModel):
    robot_id: str
    x: float
    y: float
    theta: float = 0.0


class Waypoint(BaseModel):
    x: float
    y: float
    theta: float = 0.0


class TrajectoryRequest(BaseModel):
    robot_id: str
    waypoints: list[Waypoint]


def _normalize_robot_id(rid: str) -> str:
    """Normalize incoming robot identifiers.
    - Keep special keyword 'all' as-is
    - Lowercase
    - Remove underscores
    """
    if not isinstance(rid, str):
        return rid
    r = rid.strip()
    if r.lower() == "all":
        return "all"
    return r.replace("_", "").lower()


def process_command(req: MultiRobotRequest, command: str, request: Request):
    # Normalize IDs first so we never publish limo_1 etc.
    robot_ids = [_normalize_robot_id(r) for r in req.robot_ids]

    if "all" in robot_ids:
        server_node = request.app.state.server_node
        server_node.send_command(target="all", command=command)
    else:
        for rid in robot_ids:
            server_node = request.app.state.server_node
            server_node.send_command(target=rid, command=command)
    return {"status": "sent", "targets": robot_ids, "command": command}


@router.get("/")
def get_state(robot_id: int, db=Depends(get_db)):
    return db.query(Robot).filter(Robot.robot_id == robot_id).first()


@router.post("/start")
def start(req: MultiRobotRequest, request: Request):
    # 1) persist mission in DB
    # Store normalized robot ids in the mission record
    norm_ids = [_normalize_robot_id(r) for r in req.robot_ids]
    mission = Mission(robot_ids=",".join(norm_ids), distance=0)
    add_res = add_mission_db(mission)
    if not add_res.get("ok"):
        return {"status": "error", "detail": add_res.get("error")}
    mission_id = add_res.get("mission_id")

    # 2) send ROS command
    # Reuse normalized ids for command dispatch
    norm_req = MultiRobotRequest(robot_ids=norm_ids)
    resp = process_command(norm_req, "START_MISSION", request)
    resp["mission_id"] = mission_id
    return resp


@router.post("/stop")
def stop(req: MultiRobotRequest, request: Request):
    return process_command(req, "STOP_MISSION", request)


@router.post("/identify")
def identify(req: MultiRobotRequest, request: Request):
    return process_command(req, "IDENTIFY", request)


@router.post("/goal_pose")
def send_goal_pose(req: GoalPoseRequest, request: Request):
    robot_id = _normalize_robot_id(req.robot_id)
    server_node = request.app.state.server_node
    
    # Send goal pose via ROS2
    success = server_node.publish_goal_pose(robot_id, req.x, req.y, req.theta)
    
    if success:
        return {"status": "sent", "robot_id": robot_id, "x": req.x, "y": req.y, "theta": req.theta}
    else:
        return {"status": "error", "detail": "Failed to publish goal pose"}


@router.post("/trajectory")
def send_trajectory(req: TrajectoryRequest, request: Request):
    robot_id = _normalize_robot_id(req.robot_id)
    server_node = request.app.state.server_node
    
    # Convert waypoints to list of dicts
    waypoints_data = [{"x": wp.x, "y": wp.y, "theta": wp.theta} for wp in req.waypoints]
    
    # Send trajectory via ROS2
    success = server_node.send_trajectory(robot_id, waypoints_data)
    
    if success:
        return {
            "status": "sent",
            "robot_id": robot_id,
            "waypoints_count": len(waypoints_data),
            "waypoints": waypoints_data
        }
    else:
        return {"status": "error", "detail": "Failed to send trajectory"}
