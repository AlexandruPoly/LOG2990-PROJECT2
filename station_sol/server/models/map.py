from sqlalchemy import Column, Integer, Float, String, JSON
from models.base import Base
from sqlalchemy import ForeignKey
from utils.sqlalchemy_to_pydantic import sqlalchemy_to_pydantic


class Map(Base):
    __tablename__ = "maps"

    id = Column(Integer, primary_key=True, index=True)
    id_mission = Column(Integer, ForeignKey("missions.id"))
    type = Column(String)
    robot = Column(String)
    width = Column(Integer)
    height = Column(Integer)
    resolution = Column(Float)
    origin_x = Column(Float)
    origin_y = Column(Float)
    data = Column(JSON)


MapModel = sqlalchemy_to_pydantic(
    Map, json_type_overrides={"data": list[list[int]]})
