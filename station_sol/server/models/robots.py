from sqlalchemy import Column, Integer, String
from utils.sqlalchemy_to_pydantic import sqlalchemy_to_pydantic
from models.base import Base

class Robot(Base):
    __tablename__ = 'robots'

    robot_id = Column(Integer, primary_key=True, index=True)
    state = Column(String, unique=True, index=True, nullable=False)

RobotModel = sqlalchemy_to_pydantic(Robot)