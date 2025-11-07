from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database.database import SessionLocal
from models.log import Log, LogModel

router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.get("/", response_model=list[LogModel])
def get_logs(limit: int = 50, db: Session = Depends(get_db)):
    """Return the latest logs limited by the supplied value (default 50)."""
    return db.query(Log).order_by(Log.timestamp.desc()).limit(limit).all()

@router.get("/{mission_id}", response_model=list[LogModel])
def get_logs_for_mission(mission_id: int, db: Session = Depends(get_db)):
    """Return logs for a specific mission id."""
    logs = db.query(Log).filter(Log.id_mission == mission_id).order_by(Log.timestamp.desc()).all()
    if not logs:
        return []
    return logs