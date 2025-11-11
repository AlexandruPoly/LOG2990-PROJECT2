from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database.database import get_db
from models.mission import Mission, MissionModel

router = APIRouter()


@router.get("/", response_model=list[MissionModel])
def get_missions(limit: int = 50, db: Session = Depends(get_db)):
    return db.query(Mission).order_by(Mission.id.desc()).limit(limit).all()
