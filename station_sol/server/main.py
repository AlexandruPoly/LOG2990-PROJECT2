import asyncio
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routes.robots import router as robots_router
from routes.logs import router as logs_router
from routes.missions import router as missions_router
from routes.maps import router as maps_router
from websocket.routes_ws import (
    logs_ws_router,
    robots_ws_router,
    maps_ws_router,
    presence_ws_router,
    robots_pose_ws_router,
    messages_ws_router,
)
from ros.ros_manager import RosManager
from ros.server_dispatcher import ServerDispatcher
from ros.log_collector import LogCollector
from ros.map_manager import MapManager
from database.setup_db import setup_database


@asynccontextmanager
async def lifespan(app: FastAPI):
    print("[INIT] Starting up systems...", flush=True)
    setup_database()

    ros_manager = RosManager()
    log_collector: LogCollector = ros_manager.create_node(
        node_cls=LogCollector, name="log_collector"
    )
    server_node: ServerDispatcher = ros_manager.create_node(
        node_cls=ServerDispatcher, name="server_dispatcher"
    )
    map_node: MapManager = ros_manager.create_node(
        node_cls=MapManager, name="map_manager", server_dispatcher=server_node
    )

    app.state.ros_manager = ros_manager
    app.state.log_collector = log_collector
    app.state.server_node = server_node
    app.state.map_node = map_node

    print("[INIT] All systems up", flush=True)

    async def spin_loop():
        while True:
            ros_manager.spin_once(0.05)
            await asyncio.sleep(0.01)

    app.state.spin_task = asyncio.create_task(spin_loop())
    yield


app = FastAPI(lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(robots_router, prefix="/robots")
app.include_router(logs_router, prefix="/logs")
app.include_router(missions_router, prefix="/missions")
app.include_router(maps_router, prefix="/maps")
app.include_router(logs_ws_router)
app.include_router(robots_ws_router)
app.include_router(maps_ws_router)
app.include_router(presence_ws_router)
app.include_router(robots_pose_ws_router)
app.include_router(messages_ws_router)
