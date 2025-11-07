from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from models.mission import Mission
from models.log import Log
from models.map import Map

DB_FILE = "robotdb.db"
engine = create_engine(f"sqlite:///{DB_FILE}", echo=False)
SessionLocal = sessionmaker(bind=engine)
current_mission_id = None

def add_mission_db(mission : Mission):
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

def add_log_db(log : Log):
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

def add_map_db(map : Map):
    session = SessionLocal()
    try:
        map.id_mission = current_mission_id
        session.add(map)
        session.commit()
        print(f"[DB] Added map id {map.id} for mission {current_mission_id}", flush=True)
        return {"ok": True, "map_id": map.id}
    except Exception as e:
        session.rollback()
        print("[DB ERROR] Failed to add map:", e, flush=True)
        return {"ok": False, "error": str(e)}
    finally:
        session.close()

def read_db():
    session = SessionLocal()
    logs = session.query(Log).all()
    print("[DB] Current logs:", flush=True)
    for log in logs:
        print(log.id, log.level, log.node, log.message)
    print("-----", flush=True)

    missions = session.query(Mission).all()
    print("[DB] Current missions:", flush=True)
    for mission in missions:
        print(mission.id, mission.start_time, mission.robot_ids)
    print("-----", flush=True)

    maps = session.query(Map).all()
    print("[DB] Current maps:", flush=True)
    for map in maps:
        print(map.id, map.type, map.robot, map.width, map.height)
    print("-----", flush=True)

    session.close()
