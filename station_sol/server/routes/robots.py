from fastapi import APIRouter, Request, Depends
from sqlalchemy.orm import Session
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
def start(req: MultiRobotRequest, request: Request, db: Session = Depends(get_db)):
    norm_ids_original = [_normalize_robot_id(r) for r in req.robot_ids]
    requested_all = "all" in norm_ids_original

    # For persistence we always store concrete IDs (expand 'all').
    if requested_all:
        all_robot_rows = db.query(Robot).all()
        expanded = { _normalize_robot_id(r.robot_id) for r in all_robot_rows }
        norm_ids_persist = sorted(expanded)
    else:
        norm_ids_persist = norm_ids_original

    mission = Mission(robot_ids=",".join(norm_ids_persist), distance=0)
    add_res = add_mission_db(mission)
    if not add_res.get("ok"):
        return {"status": "error", "detail": add_res.get("error")}
    mission_id = add_res.get("mission_id")

    # Dispatch exactly what the client requested so we don't alter behaviour of process_command.
    norm_req = MultiRobotRequest(robot_ids=norm_ids_original)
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


class ReturnToBaseRequest(BaseModel):
    robot_id: str


@router.post("/return_to_base")
def return_to_base(req: ReturnToBaseRequest, request: Request):
    robot_id = _normalize_robot_id(req.robot_id)
    server_node = request.app.state.server_node
    
    # Get start position from map manager
    start_pos = server_node.get_start_position(robot_id)
    
    if start_pos is None:
        return {"status": "error", "detail": f"No start position recorded for {robot_id}"}
    
    # Send goal pose to start position
    success = server_node.publish_goal_pose(
        robot_id, 
        start_pos['x'], 
        start_pos['y'], 
        start_pos.get('theta', 0.0)
    )
    
    if success:
        return {
            "status": "sent",
            "robot_id": robot_id,
            "start_position": start_pos
        }
    else:
        return {"status": "error", "detail": "Failed to publish return to base goal"}
