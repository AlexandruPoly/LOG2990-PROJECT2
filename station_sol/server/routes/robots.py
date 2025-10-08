from fastapi import APIRouter,Request
from pydantic import BaseModel

router = APIRouter()

class MultiRobotRequest(BaseModel):
    robot_ids: list[str] # use strings like "limo1", "limo2" or just "all"

def process_command(req: MultiRobotRequest, command: str, request: Request):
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
    return process_command(req, "START_MISSION", request)

@router.post("/stop")
def stop(req: MultiRobotRequest, request: Request):
    return process_command(req, "STOP_MISSION", request)

@router.post("/identify")
def identify(req: MultiRobotRequest, request: Request):
    return process_command(req, "IDENTIFY", request)