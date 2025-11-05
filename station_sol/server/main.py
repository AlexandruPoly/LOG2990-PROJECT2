from fastapi import FastAPI
from contextlib import asynccontextmanager
from database.database import engine
from routes.robots import router as robots_router
from routes.logs import router as logs_router
from routes.missions import router as missions_router
from websocket.logs_ws import router as logs_ws_router
from websocket.robots_ws import router as robots_ws_router
from fastapi.middleware.cors import CORSMiddleware
import asyncio
from ros_manager import RosManager
from ros_node import ServerNode
from log_collector import LogCollector
from database.setup_db import setup_database
from database.database import SessionLocal
from models.mission import Mission
from models.log import Log

@asynccontextmanager
async def lifespan(app: FastAPI):
    print("[INIT] Starting up systems... ⏳", flush=True)
    setup_database()

    ros_manager = RosManager()
    log_collector: LogCollector = ros_manager.create_node(node_cls=LogCollector, name="log_collector")
    server_node: ServerNode = ros_manager.create_node(node_cls=ServerNode, name="server_node")

    #app.state.loop = loop
    app.state.ros_manager = ros_manager
    app.state.log_collector = log_collector
    app.state.server_node = server_node
    
    print("[INIT] All systems up ✅", flush=True)
    async def spin_loop():
        while True:
            ros_manager.spin_once(0.05)
            await asyncio.sleep(0.01)  # avoid blocking the event loop

    # run ROS spin loop in background
    app.state.spin_task = asyncio.create_task(spin_loop())
    yield
    

app = FastAPI(lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    # Development: allow all origins and headers/methods (no credentials)
    allow_origins=["http://localhost:4200"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(robots_router, prefix="/robots")
app.include_router(logs_router, prefix="/logs")
app.include_router(missions_router, prefix="/missions")
app.include_router(logs_ws_router)
app.include_router(robots_ws_router)

