from fastapi import FastAPI
from contextlib import asynccontextmanager
from database.database import Base, engine
from routes.robots import router as robots_router
from routes.logs import router as logs_router   
from models.log import Log
from fastapi.middleware.cors import CORSMiddleware


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield

app = FastAPI(lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:4200"],  # ton frontend Angular
    allow_credentials=True,
    allow_methods=["*"],  # autorise GET, POST, PUT, DELETE, etc.
    allow_headers=["*"],  # autorise tous les headers
)


app.include_router(robots_router, prefix="/robots")
app.include_router(logs_router, prefix="/logs")