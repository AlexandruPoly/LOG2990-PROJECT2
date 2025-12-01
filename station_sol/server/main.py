import asyncio
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routes.robots import router as robots_router
from routes.history import router as history_router
from websocket.routes_ws import router as ws_router

from ros.ros_manager import RosManager
from ros.server_dispatcher import ServerDispatcher
from ros.log_collector import LogCollector
from ros.map_manager import MapManager
from ros.merge_map_multi import MergeMapNode
from ros.global_tf_node import GlobalMapTFNode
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

    tf_node = ros_manager.create_node(
        node_cls=GlobalMapTFNode,
        name="global_map_tf_node"
    )

    merge_node = ros_manager.create_node(
        node_cls=MergeMapNode,
        name="merge_map_node"
    )

    app.state.ros_manager = ros_manager
    app.state.log_collector = log_collector
    app.state.server_node = server_node
    app.state.map_node = map_node
    app.state.tf_node = tf_node
    app.state.merge_node = merge_node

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

app.include_router(robots_router, prefix="/robots", tags=["Robots"])
app.include_router(history_router, tags=["History"])
app.include_router(ws_router)
