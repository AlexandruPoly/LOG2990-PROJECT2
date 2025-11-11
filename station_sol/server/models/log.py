from sqlalchemy import Column, Integer, String, TIMESTAMP
from datetime import datetime
from models.base import Base
from sqlalchemy import ForeignKey
from utils.sqlalchemy_to_pydantic import sqlalchemy_to_pydantic


class Log(Base):
    __tablename__ = 'logs'

    id = Column(Integer, primary_key=True, index=True)
    id_mission = Column(Integer, ForeignKey("missions.id"))
    timestamp = Column(TIMESTAMP, default=lambda: datetime.now())
    level = Column(String)
    node = Column(String)
    message = Column(String)


LogModel = sqlalchemy_to_pydantic(Log)
