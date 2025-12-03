import os
from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.concurrency import run_in_threadpool
from sqlalchemy.orm import Session
from pydantic import BaseModel

from database.dependencies import get_db, get_server_node, get_robot_manager
from database.database import add_mission_db, stop_mission_db
from models.mission import Mission
from models.robots import Robot
import routes.schemas as schemas

ROBOT1_NAME = os.getenv("ROBOT_SSH_HOST_1", "limo1")
ROBOT2_NAME = os.getenv("ROBOT_SSH_HOST_2", "limo2")

router = APIRouter()


@router.get("/{robot_id}")
def get_state(robot_id: str, db: Session = Depends(get_db)):
    # Assuming robot_id is stored as string in DB based on your schema usage
    return db.query(Robot).filter(Robot.robot_id == robot_id).first()


# --- Helper for Broadcasting ---
def _send_command(server_node, ids: list[str], cmd: str):
    if "all" in ids:
        server_node.send_command(target="all", command=cmd)
    else:
        for rid in ids:
            server_node.send_command(target=rid, command=cmd)
    return {"status": "sent", "targets": ids, "command": cmd}


@router.post("/start")
async def start(
    server_node=Depends(get_server_node),
    robot_manager=Depends(get_robot_manager)
):
    if robot_manager.mission_id is not None:
        raise HTTPException(status_code=400, detail="Mission already in progress")
    
    # 1. DB Persistence (Blocking)
    mission = Mission(distance_traveled=0,
                      robot1_name=ROBOT1_NAME, 
                      robot2_name=ROBOT2_NAME)
    
    # Run blocking DB call in threadpool
    add_res = await run_in_threadpool(add_mission_db, mission)
    
    if not add_res.get("ok"):
        raise HTTPException(status_code=500, detail=add_res.get("error"))

    # 2. ROS Command
    resp = _send_command(server_node, ['limo1', 'limo2'], "START_MISSION")
    resp["mission_id"] = add_res.get("mission_id")
    
    # 3. Set mission id in manager
    robot_manager.set_mission(add_res.get("mission_id"))
    return resp

@router.post("/stop")
async def stop(
    server_node=Depends(get_server_node),
    robot_manager=Depends(get_robot_manager)
):
    # Run blocking DB call in threadpool
    distance = robot_manager.get_distance_traveled()
    await run_in_threadpool(stop_mission_db, distance)
    
    robot_manager.set_mission(None)
    return _send_command(server_node, ["limo1", "limo2"], "STOP_MISSION")


@router.post("/identify")
async def identify(req: schemas.MultiRobotRequest, server_node=Depends(get_server_node)):
    return _send_command(server_node, req.robot_ids, "IDENTIFY")


@router.post("/goal_pose")
async def send_goal_pose(req: schemas.GoalPoseRequest, server_node=Depends(get_server_node)):
    if server_node.publish_goal_pose(req.robot_id, req.x, req.y, req.theta):
        return {"status": "sent", **req.model_dump()}
    raise HTTPException(status_code=500, detail="Failed to publish goal pose")


@router.post("/trajectory")
async def send_trajectory(req: schemas.TrajectoryRequest, server_node=Depends(get_server_node)):
    waypoints = [w.model_dump() for w in req.waypoints]
    if server_node.send_trajectory(req.robot_id, waypoints):
        return {"status": "sent", "robot_id": req.robot_id, "waypoints_count": len(waypoints)}
    raise HTTPException(status_code=500, detail="Failed to send trajectory")


class GeofenceRequest(BaseModel):
    x1: float
    y1: float
    x2: float
    y2: float


# Global storage for geofence (in-memory for now, could be moved to database)
_geofence_storage: dict | None = None


@router.post("/geofence")
def set_geofence(req: GeofenceRequest, request: Request):
    """Store geofence coordinates (world frame in meters) and publish to robots"""
    global _geofence_storage
    
    # Validate minimum area (4 m²)
    width = abs(req.x2 - req.x1)
    height = abs(req.y2 - req.y1)
    area = width * height
    
    if area < 4.0:
        return {
            "status": "error",
            "detail": f"Geofence area too small: {area:.2f} m² (minimum 4.0 m²)"
        }
    
    _geofence_storage = {
        "x1": req.x1,
        "y1": req.y1,
        "x2": req.x2,
        "y2": req.y2,
        "width": width,
        "height": height,
        "area": area
    }
    
    # Publish geofence command to all robots via ROS topics
    import json
    geofence_cmd = json.dumps({
        "command": "set",
        "x1": req.x1,
        "y1": req.y1,
        "x2": req.x2,
        "y2": req.y2
    })
    
    server_node = request.app.state.server_node
    for robot_id in ["limo1", "limo2"]:
        server_node.publish_geofence_command(robot_id, geofence_cmd)
    
    return {
        "status": "success",
        "geofence": _geofence_storage
    }


@router.get("/geofence")
def get_geofence():
    """Retrieve current geofence"""
    if _geofence_storage is None:
        return {"status": "none", "geofence": None}
    
    return {
        "status": "active",
        "geofence": _geofence_storage
    }


@router.delete("/geofence")
def clear_geofence(request: Request):
    """Clear the geofence and publish to robots"""
    global _geofence_storage
    _geofence_storage = None
    
    # Publish clear command to all robots via ROS topics
    import json
    clear_cmd = json.dumps({"command": "clear"})
    
    server_node = request.app.state.server_node
    for robot_id in ["limo1", "limo2"]:
        server_node.publish_geofence_command(robot_id, clear_cmd)
    
    return {"status": "cleared"}


@router.post("/return_to_base")
async def return_to_base(req: schemas.ReturnToBaseRequest, server_node=Depends(get_server_node)):
    start_pos = server_node.get_start_position(req.robot_id)
    
    if not start_pos:
        raise HTTPException(status_code=404, detail=f"No start position for {req.robot_id}")
    
    success = server_node.publish_goal_pose(
        req.robot_id, start_pos['x'], start_pos['y'], start_pos.get('theta', 0.0)
    )
    
    if success:
        return {"status": "sent", "robot_id": req.robot_id, "target": start_pos}
    raise HTTPException(status_code=500, detail="Failed to publish return command")


@router.post("/p2p")
def p2p(server_node=Depends(get_server_node)):
    return server_node.send_p2p_command()
