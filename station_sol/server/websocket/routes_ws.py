from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from websocket.manager_ws import manager, Channel

router = APIRouter()


@router.websocket("/ws/{channel_name}")
async def websocket_endpoint(websocket: WebSocket, channel_name: str):
    try:
        # Check if the URL matches an Enum value
        valid_channel = Channel(channel_name)
    except ValueError:
        await websocket.close(code=1003)
        return

    await manager.connect(websocket, valid_channel)
    
    try:
        while True:
            # Keep connection open
            await websocket.receive_text()
    except WebSocketDisconnect:
        await manager.disconnect(websocket, valid_channel)
    except Exception:
        await manager.disconnect(websocket, valid_channel)
