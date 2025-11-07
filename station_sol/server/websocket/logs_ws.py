from fastapi import WebSocket, APIRouter
from websocket.manager_ws import register, unregister

router = APIRouter()

@router.websocket("/ws/logs")
async def websocket_logs(websocket: WebSocket):
    await websocket.accept()
    await register(websocket, "logs")
    try:
        while True:
            await websocket.receive_text()
    except Exception:
        pass
    finally:
        await unregister(websocket, "logs")