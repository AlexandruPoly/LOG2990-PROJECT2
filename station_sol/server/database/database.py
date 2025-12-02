from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from datetime import datetime

from models.mission import Mission
from models.log import Log
from models.map import Map
# Removed circular import: from main import app.state.robot_manager as robot_manager

DB_FILE = "database/UVRobotics.db"
engine = create_engine(f"sqlite:///{DB_FILE}", echo=False)
SessionLocal = sessionmaker(bind=engine)
current_mission_id = None


def add_mission_db(mission: Mission):
    session = SessionLocal()
    global current_mission_id
    try:
        session.add(mission)
        session.commit()
        current_mission_id = mission.id
        return {"ok": True, "mission_id": mission.id}
    except Exception as e:
        session.rollback()
        return {"ok": False, "error": str(e)}
    finally:
        session.close()


def add_log_db(log: Log):
    session = SessionLocal()
    try:
        log.id_mission = current_mission_id
        session.add(log)
        session.commit()
        return {"ok": True, "log_id": log.id}
    except Exception as e:
        session.rollback()
        return {"ok": False, "error": str(e)}
    finally:
        session.close()


def add_map_db(map: Map):
    session = SessionLocal()
    try:
        map.id_mission = current_mission_id
        session.add(map)
        session.commit()
        return {"ok": True, "map_id": map.id}
    except Exception as e:
        session.rollback()
        return {"ok": False, "error": str(e)}
    finally:
        session.close()


def stop_mission_db(distance_traveled: float):
    global current_mission_id
    session = SessionLocal()
    try:
        session.query(Mission).filter(Mission.id == current_mission_id).update({"end_time": datetime.now()})
        session.query(Mission).filter(Mission.id == current_mission_id).update({"distance_traveled": distance_traveled})
        session.commit()
    except Exception as e:
        session.rollback()
        return {"ok": False, "error": str(e)}
    finally:
        session.close()
    current_mission_id = None
