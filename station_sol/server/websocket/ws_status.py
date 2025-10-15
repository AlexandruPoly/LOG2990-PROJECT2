from fastapi import APIRouter, WebSocket
from websocket.manager_ws import register, unregister

router = APIRouter()

@router.websocket("/ws/status")
async def websocket_status(websocket: WebSocket):
    await websocket.accept()
    await register(websocket)
    try:
        while True:
            # Le client n'envoie rien, on garde la connexion ouverte
            await websocket.receive_text()
    except Exception:
        pass
    finally:
        await unregister(websocket)
