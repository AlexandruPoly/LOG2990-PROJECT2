from fastapi import Request
from database.database import SessionLocal


# DB Dependency (Standard)
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ROS Node Dependencies
def get_server_node(request: Request):
    return request.app.state.server_node


def get_map_node(request: Request):
    return request.app.state.map_node


def get_robot_manager(request: Request):
    return request.app.state.robot_manager
