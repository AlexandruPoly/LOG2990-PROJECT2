from datetime import datetime
from fastapi import APIRouter, Request, Depends
from pydantic import BaseModel
from database.database import SessionLocal, add_mission_db, read_db
from models.mission import Mission
from models.robots import Robot

router = APIRouter()

class MultiRobotRequest(BaseModel):
    robot_ids: list[str]  # use strings like "limo1", "limo2" or just "all"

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
    # read_db()  # for debugging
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

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.get("/")
def get_state(robot_id: int, db=Depends(get_db)):
    return  db.query(Robot).filter(Robot.robot_id == robot_id).first()

@router.post("/start")
def start(req: MultiRobotRequest, request: Request):
    # 1) persist mission in DB
    # Store normalized robot ids in the mission record
    norm_ids = [_normalize_robot_id(r) for r in req.robot_ids]
    mission = Mission( robot_ids=",".join(norm_ids) , distance=0 )
    add_res = add_mission_db(mission)
    if not add_res.get("ok"):
        return {"status": "error", "detail": add_res.get("error")}
    mission_id = add_res.get("mission_id")

    # 2) send ROS command
    # Reuse normalized ids for command dispatch
    resp = process_command(MultiRobotRequest(robot_ids=norm_ids), "START_MISSION", request)
    resp["mission_id"] = mission_id
    return resp


@router.post("/stop")
def stop(req: MultiRobotRequest, request: Request):
    return process_command(req, "STOP_MISSION", request)


@router.post("/identify")
def identify(req: MultiRobotRequest, request: Request):
    return process_command(req, "IDENTIFY", request)