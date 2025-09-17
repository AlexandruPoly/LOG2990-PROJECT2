from sqlalchemy import Column, Integer, String, TIMESTAMP
from datetime import datetime
from database import Base

class Robot(Base):
    __tablename__ = 'robots'
    id = Column(Integer, primary_key=True)
    name = Column(String)
    model = Column(String)
    created_at = Column(TIMESTAMP, default=lambda: datetime.now())