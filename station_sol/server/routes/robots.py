from datetime import datetime
from fastapi import APIRouter, Request
from pydantic import BaseModel
from database.database import add_mission_db, read_db
from models.mission import Mission

router = APIRouter()

class MultiRobotRequest(BaseModel):
    robot_ids: list[str]  # use strings like "limo1", "limo2" or just "all"

def process_command(req: MultiRobotRequest, command: str, request: Request):
    read_db()  # for debugging
    if "all" in req.robot_ids:
        server_node = request.app.state.server_node
        server_node.send_command(target="all", command=command)
    else:
        for rid in req.robot_ids:
            server_node = request.app.state.server_node
            server_node.send_command(target=rid, command=command)
    return {"status": "sent", "targets": req.robot_ids, "command": command}

@router.post("/start")
def start(req: MultiRobotRequest, request: Request):
    # 1) persist mission in DB
    mission = Mission( timestamp=datetime.now(), duration=0, robots=",".join(req.robot_ids) , distance=0 )
    add_res = add_mission_db(mission)
    if not add_res.get("ok"):
        return {"status": "error", "detail": add_res.get("error")}
    mission_id = add_res.get("mission_id")

    # 2) send ROS command
    resp = process_command(req, "START_MISSION", request)
    resp["mission_id"] = mission_id
    return resp


@router.post("/stop")
def stop(req: MultiRobotRequest, request: Request):
    return process_command(req, "STOP_MISSION", request)


@router.post("/identify")
def identify(req: MultiRobotRequest, request: Request):
    return process_command(req, "IDENTIFY", request)