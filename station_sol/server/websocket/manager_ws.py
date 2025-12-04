from fastapi import WebSocket
from typing import Dict, Set, Type, Any, List
from collections import defaultdict
from enum import Enum
from pydantic import BaseModel
from websocket.schemas import WsLogMessage, WsMapUpdate, WsMessage, WsRobot


class Channel(str, Enum):
    LOGS = "logs"
    MAPS = "maps"
    PRESENCE = "presence"
    MESSAGES = "messages"
    ROBOTS = "robots"


class ConnectionManager:
    def __init__(self):
        self.connections: Dict[str, Set[WebSocket]] = defaultdict(set)
        self.presence_order: List[WebSocket] = []
        
        self.model_registry: Dict[str, Type[BaseModel]] = {
            Channel.LOGS: WsLogMessage,
            Channel.ROBOTS: WsRobot,
            Channel.MAPS: WsMapUpdate,
            Channel.MESSAGES: WsMessage,
        }

    async def connect(self, ws: WebSocket, channel: str):
        await ws.accept()
        self.connections[channel].add(ws)
        
        if channel == Channel.PRESENCE:
            if ws not in self.presence_order:
                self.presence_order.append(ws)
            await self._update_presence_roles()

    async def disconnect(self, ws: WebSocket, channel: str):
        self.connections[channel].discard(ws)
        
        if channel == Channel.PRESENCE:
            if ws in self.presence_order:
                self.presence_order.remove(ws)
            await self._update_presence_roles()

    async def _update_presence_roles(self):
        for idx, ws in enumerate(self.presence_order[:]):
            try:
                await ws.send_json({"type": "role", "primary": idx == 0})
            except Exception:
                pass

    async def broadcast(self, channel: Channel, payload: Any):
        channel_key = channel.value
        if not self.connections[channel_key]:
            return

        model = self.model_registry.get(channel)
        final_payload = payload
        
        if model:
            try:
                validated = model.model_validate(payload)
                final_payload = validated.model_dump(mode='json')
            except Exception as e:
                print(f"[VALIDATION ERROR] {channel_key}: {e}")
                return

        for ws in list(self.connections[channel_key]):
            try:
                await ws.send_json(final_payload)
            except Exception as e:
                print(f"[BROADCAST ERROR] {channel_key}: {e}")
                await self.disconnect(ws, channel_key)


manager = ConnectionManager()
