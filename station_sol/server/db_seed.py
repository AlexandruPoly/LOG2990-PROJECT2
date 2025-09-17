from models import Robot
from database import SessionLocal

def create_dummy_robots():
    db = SessionLocal()
    dummy_robots = [
        Robot(name="Robo1", model="Alpha"),
        Robot(name="Robo2", model="Beta"),
        Robot(name="Robo3", model="Gamma")
    ]
    db.add_all(dummy_robots)
    db.commit()
    db.close()
    print("Dummy robots created!")