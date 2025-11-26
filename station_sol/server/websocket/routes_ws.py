from fastapi import APIRouter, WebSocket
from websocket.factory import make_simple_ws_router
from websocket.manager_ws import register_presence, unregister

logs_ws_router = make_simple_ws_router("/ws/logs", "logs")
robots_ws_router = make_simple_ws_router("/ws/robots", "robots")
maps_ws_router = make_simple_ws_router("/ws/maps", "maps")
robots_pose_ws_router = make_simple_ws_router("/ws/robots_pose", "robots_pose")
messages_ws_router = make_simple_ws_router("/ws/messages", "messages")

presence_ws_router = APIRouter()


@presence_ws_router.websocket("/ws/presence")
async def presence_ws(websocket: WebSocket):
    await websocket.accept()
    try:
        await register_presence(websocket)
        while True:
            await websocket.receive_text()
    except Exception:
        pass
    finally:
        await unregister(websocket, "presence")
