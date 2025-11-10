from fastapi import WebSocket
from typing import Dict, Set, Type
from pydantic import BaseModel, ValidationError

from websocket.schemas import RobotStatus, LogMessage, MapPayload
from datetime import datetime
from typing import Any

connections: Dict[str, Set[WebSocket]] = {
    "logs": set(),
    "robots": set(),
    "maps": set(),
}


async def register(ws: WebSocket, channel: str):
    if channel not in connections:
        connections[channel] = set()
    connections[channel].add(ws)


async def unregister(ws: WebSocket, channel: str):
    if channel in connections and ws in connections[channel]:
        connections[channel].remove(ws)


async def broadcast(channel: str, payload):
    if not connections.get(channel):
        print(f"[BROADCAST] No active connections in '{channel}'", flush=True)
        return

    for ws in connections[channel].copy():
        try:
            await ws.send_json(payload)
        except Exception as e:
            print(f"[BROADCAST ERROR] {channel}: {e}", flush=True)
            await unregister(ws, channel)


async def broadcast_validated(channel: str, payload, model: Type[BaseModel]):
    try:
        validated = model.model_validate(payload)
    except Exception as e:
        print(f"[BROADCAST VALIDATION ERROR] channel={channel} exception={e}", flush=True)
        return

    out = validated.model_dump()

    def _convert(obj: Any):
        if isinstance(obj, datetime):
            return obj.isoformat()
        if isinstance(obj, dict):
            return {k: _convert(v) for k, v in obj.items()}
        if isinstance(obj, list):
            return [_convert(v) for v in obj]
        return obj

    out = _convert(out)
    await broadcast(channel, out)


async def send_logs(payload):
    await broadcast_validated("logs", payload, LogMessage)


async def send_robot(payload):
    await broadcast("robots", payload, RobotStatus)


async def send_maps(payload):
    await broadcast_validated("maps", payload, MapPayload)


def get_active_connections(channel: str) -> int:
    return len(connections.get(channel, []))
