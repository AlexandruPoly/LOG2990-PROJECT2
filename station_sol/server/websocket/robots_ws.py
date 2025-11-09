from fastapi import APIRouter, WebSocket
from websocket.manager_ws import register, unregister

router = APIRouter()

@router.websocket("/ws/robots")
async def websocket_status(websocket: WebSocket):
    await websocket.accept()
    await register(websocket, "robots")
    try:
        while True:
            await websocket.receive_text()
    except Exception:
        pass
    finally:
        await unregister(websocket, "robots")
