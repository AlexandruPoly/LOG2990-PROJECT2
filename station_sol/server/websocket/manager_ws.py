from fastapi import WebSocket
from typing import Dict, Set

# Connexions groupées par canal
connections: Dict[str, Set[WebSocket]] = {
    "logs": set(),
    "robots": set(),
    "maps": set(),
}

async def register(ws: WebSocket, channel: str):
    if channel not in connections:
        connections[channel] = set()
    connections[channel].add(ws)
    #print(f"connections: {connections}", flush=True)
    print(f"[WS] Client connected to '{channel}', total: {len(connections[channel])}", flush=True)

async def unregister(ws: WebSocket, channel: str):
    if channel in connections and ws in connections[channel]:
        connections[channel].remove(ws)
        print(f"[WS] Client disconnected from '{channel}', total: {len(connections[channel])}", flush=True)

async def broadcast(channel: str, payload):
    """Envoie à tous les clients d'un canal donné."""
    #print(f"[BROADCAST] channel connections: {connections}", flush=True)
    if not connections.get(channel):
        print(f"[BROADCAST] No active connections in '{channel}'", flush=True)
        return

    #print(f"[BROADCAST] Sending to '{channel}': {payload}", flush=True)
    for ws in connections[channel].copy():
        try:
            #print(f"[BROADCAST] Payload to send: {payload}", flush=True)
            await ws.send_json(payload)
        except Exception as e:
            print(f"[BROADCAST ERROR] {channel}: {e}", flush=True)
            await unregister(ws, channel)

# Fonctions dédiées (facultatives, juste pour clarté)
async def send_logs(payload):
    await broadcast("logs", payload)

async def send_robot(payload):
    await broadcast("robots", payload)

async def send_maps(payload):
    await broadcast("maps", payload)

def get_active_connections(channel: str) -> int:
    return len(connections.get(channel, []))
