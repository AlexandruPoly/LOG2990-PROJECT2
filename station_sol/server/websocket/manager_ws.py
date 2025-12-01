from fastapi import WebSocket
from typing import Dict, Set, Type, Any, List
from collections import defaultdict
from enum import Enum
from pydantic import BaseModel
from websocket.schemas import WsRobotStatus, WsLogMessage, WsMapUpdate, WsRobotPose, WsMessage, WsRobot


class Channel(str, Enum):
    LOGS = "logs"
    ROBOTS = "robots"
    MAPS = "maps"
    PRESENCE = "presence"
    ROBOTS_POSE = "robots_pose"
    MESSAGES = "messages"
    ROBOTS_TEST = "robots_test"


class ConnectionManager:
    def __init__(self):
        # Defaultdict prevents "if channel not in connections" checks
        self.connections: Dict[str, Set[WebSocket]] = defaultdict(set)
        self.presence_order: List[WebSocket] = []
        
        self.model_registry: Dict[str, Type[BaseModel]] = {
            Channel.LOGS: WsLogMessage,
            Channel.ROBOTS: WsRobotStatus,
            Channel.MAPS: WsMapUpdate,
            Channel.ROBOTS_POSE: WsRobotPose,
            Channel.MESSAGES: WsMessage,
            Channel.ROBOTS_TEST: WsRobot,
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
        # Copy list to handle disconnections during iteration safety
        for idx, ws in enumerate(self.presence_order[:]):
            try:
                await ws.send_json({"type": "role", "primary": idx == 0})
            except Exception:
                # If send fails, assume disconnect (handled by endpoint finally block)
                pass

    async def broadcast(self, channel: Channel, payload: Any):
        channel_key = channel.value
        if not self.connections[channel_key]:
            return

        # 1. Validate and Serialize
        model = self.model_registry.get(channel)
        final_payload = payload
        
        if model:
            try:
                # mode='json' automatically handles datetime -> ISO string
                validated = model.model_validate(payload)
                final_payload = validated.model_dump(mode='json')
            except Exception as e:
                print(f"[VALIDATION ERROR] {channel_key}: {e}")
                return

        # 2. Send to all
        # Create a copy to allow modifying the set (removing dead connections) during iteration
        for ws in list(self.connections[channel_key]):
            try:
                await ws.send_json(final_payload)
            except Exception as e:
                print(f"[BROADCAST ERROR] {channel_key}: {e}")
                await self.disconnect(ws, channel_key)


# Singleton instance
manager = ConnectionManager()
