from fastapi import FastAPI
from contextlib import asynccontextmanager
from database import Base, engine
from db_seed import create_dummy_robots
from routes.robots import router as robots_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create tables
    Base.metadata.create_all(bind=engine)
    # Insert dummy robots
    create_dummy_robots()
    yield

app = FastAPI(lifespan=lifespan)

# Include routers
app.include_router(robots_router, prefix="/robots")

@app.get("/")
def root():
    return {"message": "Robot server is running!"}