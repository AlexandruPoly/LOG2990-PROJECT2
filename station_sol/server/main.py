import asyncio
from contextlib import asynccontextmanager
import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routes.robots import router as robots_router
from routes.history import router as history_router
from websocket.routes_ws import router as ws_router

from ros.ros_manager import RosManager
from ros.server_dispatcher import ServerDispatcher
from ros.log_collector import LogCollector
from ros.map_manager import MapManager
from database.setup_db import setup_database
from utils.robot_manager import RobotManager, Robot

ROBOT1_NAME = os.getenv("ROBOT_SSH_HOST_1", "limo1")
ROBOT2_NAME = os.getenv("ROBOT_SSH_HOST_2", "limo2")


@asynccontextmanager
async def lifespan(app: FastAPI):
    try:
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
        app.state.robot_manager = RobotManager()
        
        # Inject robot_manager into nodes
        server_node.robot_manager = app.state.robot_manager
        map_node.robot_manager = app.state.robot_manager
        
        app.state.robot_manager.add_robot(Robot(robot_id="limo1", name=ROBOT1_NAME))
        app.state.robot_manager.add_robot(Robot(robot_id="limo2", name=ROBOT2_NAME))

        print("[INIT] All systems up", flush=True)

        async def spin_loop():
            while True:
                ros_manager.spin_once(0.05)
                await asyncio.sleep(0.01)

        app.state.spin_task = asyncio.create_task(spin_loop())
        yield
    except Exception as e:
        # Global startup error catcher: log to stdout for docker logs
        print(f"[FATAL] Startup error: {e}", flush=True)
        # Re-raise to let uvicorn show traceback and exit cleanly
        raise


app = FastAPI(lifespan=lifespan)


# Global exception handler for runtime errors
@app.exception_handler(Exception)
async def global_exception_handler(request, exc: Exception):
    # Log the error to stdout (visible in docker logs)
    print(f"[ERROR] Unhandled exception: {exc}", flush=True)
    # Return a minimal JSON response
    return {
        "detail": "Server encountered an unexpected error.",
        "error": str(exc)
    }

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
