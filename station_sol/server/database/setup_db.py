import os
from database.database import Base, engine, DB_FILE

def setup_database():
    # Remove old DB if exists
    if os.path.exists(DB_FILE):
        os.remove(DB_FILE)
        print("Old database deleted.")

    # Create tables
    Base.metadata.create_all(bind=engine)
    print("Database and tables created successfully!")
