from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database.database import get_db
from models.log import Log

router = APIRouter()

@router.get("/")
def get_logs(limit: int = 50, db: Session = Depends(get_db)):
    return db.query(Log).order_by(Log.timestamp.desc()).limit(limit).all()
