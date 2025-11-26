from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database.database import get_db
from models.map import Map, MapModel

router = APIRouter()


@router.get("/", response_model=list[MapModel])
def get_maps(limit: int | None = None, mission_id: int | None = None, db: Session = Depends(get_db)):
    query = db.query(Map)
    if mission_id is not None:
        query = query.filter(Map.id_mission == mission_id)
    query = query.order_by(Map.id.desc())
    if limit is not None and limit > 0:
        query = query.limit(limit)
    return query.all()
