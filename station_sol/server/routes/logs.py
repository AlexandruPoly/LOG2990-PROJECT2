from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database.database import get_db
from models.log import Log, LogModel

router = APIRouter()


@router.get("/")
def get_logs(limit: int = 50, db: Session = Depends(get_db)):
    """Return the latest logs limited by the supplied value (default 50)."""
    return db.query(Log).order_by(Log.timestamp.desc()).limit(limit).all()


@router.get("/{mission_id}", response_model=list[LogModel])
def get_logs_for_mission(mission_id: int, db: Session = Depends(get_db)):
    """Return logs for a specific mission id."""
    logs_filtered = db.query(Log).filter(Log.id_mission == mission_id)
    logs = logs_filtered.order_by(Log.timestamp.desc()).all()
    if not logs:
        return []
    return logs
