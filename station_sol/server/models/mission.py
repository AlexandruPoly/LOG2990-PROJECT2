from sqlalchemy import Column, Integer, String, Boolean, TIMESTAMP
from datetime import datetime
from models.base import Base
from utils.sqlalchemy_to_pydantic import sqlalchemy_to_pydantic


class Mission(Base):
    __tablename__ = 'missions'

    id = Column(Integer, primary_key=True, index=True)
    start_time = Column(TIMESTAMP, default=lambda: datetime.now())
    end_time = Column(TIMESTAMP, nullable=True)
    robot_ids = Column(String)
    distance = Column(Integer)
    is_simulation = Column(Boolean, nullable=True)
    robot1_name = Column(String, nullable=True)
    robot2_name = Column(String, nullable=True)

    @property
    def duration(self):
        if self.end_time and self.start_time:
            return (self.end_time - self.start_time).total_seconds()
        return None


MissionModel = sqlalchemy_to_pydantic(Mission)
