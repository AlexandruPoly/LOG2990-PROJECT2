from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database.database import SessionLocal
from models.map import Map, MapModel

router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.get("/", response_model=list[MapModel])
def get_maps(limit: int = 50, db: Session = Depends(get_db)):
    return db.query(Map).order_by(Map.id.desc()).limit(limit).all()