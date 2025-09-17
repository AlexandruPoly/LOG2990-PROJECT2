import os
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

DB_FILE = "robotdb.db"

# Remove DB file at startup for fresh DB
if os.path.exists(DB_FILE):
    os.remove(DB_FILE)

engine = create_engine(f"sqlite:///{DB_FILE}", echo=False)
SessionLocal = sessionmaker(bind=engine)
Base = declarative_base()