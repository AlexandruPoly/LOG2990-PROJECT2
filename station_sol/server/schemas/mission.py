from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class MissionRead(BaseModel):
    id: int
    start_time: datetime
    end_time: Optional[datetime] = None
    robots: Optional[str] = None
    distance: Optional[int] = None
    is_simulation: Optional[bool] = None
    duration: Optional[float] = None

    class Config:
        orm_mode = True