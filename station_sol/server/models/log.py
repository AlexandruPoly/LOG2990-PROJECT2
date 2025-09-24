from sqlalchemy import Column, Integer, String, TIMESTAMP
from datetime import datetime
from database.database import Base

class Log(Base):
    __tablename__ = 'logs'

    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(TIMESTAMP, default=lambda: datetime.now())
    level = Column(String)
    node = Column(String)
    message = Column(String)