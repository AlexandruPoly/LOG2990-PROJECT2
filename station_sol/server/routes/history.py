from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List

from database.dependencies import get_db
from models.log import Log, LogModel
from models.map import Map, MapModel
from models.mission import Mission, MissionModel

router = APIRouter()


# --- Logs ---
@router.get("/logs", response_model=List[LogModel])
def get_logs(limit: int = 50, mission_id: int = None, db: Session = Depends(get_db)):
    query = db.query(Log)
    if mission_id:
        query = query.filter(Log.id_mission == mission_id)
    return query.order_by(Log.timestamp.desc()).limit(limit).all()


# --- Maps ---
@router.get("/maps", response_model=list[MapModel])
def get_maps(limit: int | None = None, mission_id: int | None = None, db: Session = Depends(get_db)):
    query = db.query(Map)
    if mission_id is not None:
        query = query.filter(Map.id_mission == mission_id)
    query = query.order_by(Map.id.desc())
    if limit is not None and limit > 0:
        query = query.limit(limit)
    return query.all()


# --- Missions ---
@router.get("/missions", response_model=List[MissionModel])
def get_missions(limit: int = 50, db: Session = Depends(get_db)):
    return db.query(Mission).order_by(Mission.id.desc()).limit(limit).all()
