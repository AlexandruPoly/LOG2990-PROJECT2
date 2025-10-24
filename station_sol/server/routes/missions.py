from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database.database import SessionLocal
from models.mission import Mission
from schemas.mission import MissionRead

router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.get("/", response_model=list[MissionRead])
def get_missions(limit: int = 50, db: Session = Depends(get_db)):
    return db.query(Mission).order_by(Mission.id.desc()).limit(limit).all()