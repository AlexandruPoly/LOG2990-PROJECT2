from fastapi import APIRouter
from models import Robot
from database import SessionLocal

router = APIRouter()

@router.get("/")
def list_robots():
    db = SessionLocal()
    robots = db.query(Robot).all()
    db.close()
    return [{"id": r.id, "name": r.name, "model": r.model} for r in robots]