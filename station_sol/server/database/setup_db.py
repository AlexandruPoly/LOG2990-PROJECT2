import os
from database.database import engine, DB_FILE
from models.base import Base


def setup_database():
    if os.path.exists(DB_FILE):
        os.remove(DB_FILE)

    Base.metadata.create_all(bind=engine)
