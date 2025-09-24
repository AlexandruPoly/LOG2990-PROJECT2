from fastapi import APIRouter
from ros_node import ros_server
from pydantic import BaseModel

router = APIRouter()

class MultiRobotRequest(BaseModel):
    robot_ids: list[str] # use strings like "robot1", "robot2" or just "all"

def process_command(req: MultiRobotRequest, command: str):
    if "all" in req.robot_ids:
        ros_server.send_command("all", command)
    else:
        for rid in req.robot_ids:
            ros_server.send_command(rid, command)
    return {"status": "sent", "targets": req.robot_ids, "command": command}

@router.post("/start")
def start(req: MultiRobotRequest):
    return process_command(req, "START_MISSION")

@router.post("/stop")
def stop(req: MultiRobotRequest):
    return process_command(req, "STOP_MISSION")

@router.post("/identify")
def identify(req: MultiRobotRequest):
    return process_command(req, "IDENTIFY_MISSION")