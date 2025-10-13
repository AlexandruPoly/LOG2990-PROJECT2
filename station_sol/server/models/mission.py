from sqlalchemy import Column, Integer, String, TIMESTAMP
from datetime import datetime
from models.base import Base

class Mission(Base):
    __tablename__ = 'missions'

    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(TIMESTAMP, default=lambda: datetime.now())
    duration = Column(Integer)
    robots = Column(String)
    distance = Column(Integer)