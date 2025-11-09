from fastapi import APIRouter, WebSocket
from websocket.manager_ws import register, unregister


def make_simple_ws_router(path: str, channel: str) -> APIRouter:
    router = APIRouter()

    @router.websocket(path)
    async def _ws(websocket: WebSocket):
        await websocket.accept()
        await register(websocket, channel)
        try:
            while True:
                await websocket.receive_text()
        except Exception:
            pass
        finally:
            await unregister(websocket, channel)

    return router
