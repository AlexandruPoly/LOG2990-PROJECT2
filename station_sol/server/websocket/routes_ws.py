from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from websocket.manager_ws import manager, Channel

router = APIRouter()


@router.websocket("/ws/{channel_name}")
async def websocket_endpoint(websocket: WebSocket, channel_name: str):
    # DEBUG 1: Did the request even reach the server?
    print(f"--- DEBUG: Incoming Connection Request for: '{channel_name}' ---")
    
    try:
        # Check if the URL matches an Enum value
        valid_channel = Channel(channel_name)
        print(f"--- DEBUG: Channel '{channel_name}' is VALID. ---")
    except ValueError:
        # This runs if client sends "/ws/log" (typo) or "/ws/unknown"
        print(f"--- DEBUG: FAILED. '{channel_name}' is not in {[c.value for c in Channel]} ---")
        await websocket.close(code=1003)
        return

    # DEBUG 2: Connecting to manager
    print("--- DEBUG: Registering socket to manager... ---")
    await manager.connect(websocket, valid_channel)
    
    try:
        while True:
            # Keep connection open
            await websocket.receive_text()
    except WebSocketDisconnect:
        print(f"--- DEBUG: Client disconnected from {channel_name} ---")
        await manager.disconnect(websocket, valid_channel)
    except Exception as e:
        print(f"--- DEBUG: Error in loop: {e} ---")
        await manager.disconnect(websocket, valid_channel)
