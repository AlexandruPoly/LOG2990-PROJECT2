from fastapi import WebSocket
from typing import Dict, Set, Type, Any
from enum import Enum
from pydantic import BaseModel
from websocket.schemas import WsRobotStatus, WsLogMessage, WsMapUpdate, WsRobotPose, WsMessage
from datetime import datetime


class Channel(str, Enum):
    LOGS = "logs"
    ROBOTS = "robots"
    MAPS = "maps"
    PRESENCE = "presence"
    ROBOTS_POSE = "robots_pose"
    MESSAGES = "messages"


MODEL_REGISTRY: Dict[Channel, Type[BaseModel]] = {
    Channel.LOGS: WsLogMessage,
    Channel.ROBOTS: WsRobotStatus,
    Channel.MAPS: WsMapUpdate,
    Channel.ROBOTS_POSE: WsRobotPose,
    Channel.MESSAGES: WsMessage,
}

connections: Dict[str, Set[WebSocket]] = {
    channel.value: set() for channel in Channel
}

presence_order: list[WebSocket] = []


async def register(ws: WebSocket, channel: str):
    if channel not in connections:
        connections[channel] = set()
    connections[channel].add(ws)


async def unregister(ws: WebSocket, channel: str):
    if channel in connections and ws in connections[channel]:
        connections[channel].remove(ws)

    if channel == "presence":
        try:
            presence_order.remove(ws)
        except ValueError:
            pass
        await _update_presence_roles()


async def broadcast(channel: str, payload):
    if not connections.get(channel):
        # No active connections — keep silent to avoid log spam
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
        print(f"[BROADCAST VALIDATION ERROR] channel={channel} exception={e}",
              flush=True)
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


async def send(channel: Channel, payload: Any):
    model = MODEL_REGISTRY.get(channel)
    if model:
        await broadcast_validated(channel.value, payload, model)
    else:
        await broadcast(channel.value, payload)


def get_active_connections(channel: str) -> int:
    return len(connections.get(channel, []))


async def register_presence(ws: WebSocket):
    # add to set and ordered list
    connections.setdefault("presence", set()).add(ws)
    if ws not in presence_order:
        presence_order.append(ws)
    await _update_presence_roles()


async def _update_presence_roles():
    # First in order is primary; others are not
    for idx, ws in enumerate(presence_order.copy()):
        try:
            await ws.send_json({"type": "role", "primary": idx == 0})
        except Exception as e:
            print(f"[PRESENCE ERROR] {e}", flush=True)
            # Drop dead sockets
            await unregister(ws, "presence")
