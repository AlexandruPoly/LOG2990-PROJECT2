from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database.database import get_db
from models.map import Map, MapModel

router = APIRouter()


@router.get("/", response_model=list[MapModel])
def get_maps(limit: int = 1, db: Session = Depends(get_db)):
    return db.query(Map).order_by(Map.id.desc()).limit(limit).all()
