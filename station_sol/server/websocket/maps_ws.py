from fastapi import WebSocket, APIRouter
from websocket.manager_ws import register, unregister

router = APIRouter()

@router.websocket("/ws/maps")
async def websocket_maps(websocket: WebSocket):
    await websocket.accept()
    await register(websocket, "maps")
    try:
        while True:
            await websocket.receive_text()
    except Exception:
        pass
    finally:
        await unregister(websocket, "maps")