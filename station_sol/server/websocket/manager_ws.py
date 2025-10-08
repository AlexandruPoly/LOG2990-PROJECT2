from fastapi import WebSocket
from typing import Set

active_connections : Set[WebSocket] = set()

async def register(ws):
    active_connections.add(ws)
    print(f"[WS] Client connected, total: {len(active_connections)}", flush=True)

async def unregister(ws):
    active_connections.remove(ws)
    print(f"[WS] Client disconnected, total: {len(active_connections)}", flush=True)

async def broadcast(payload):
    if not active_connections:
        print("[BROADCAST] No active connections", flush=True)
        return
    print(f"[BROADCAST] Sending payload: {payload}", flush=True)
    for ws in active_connections.copy():
        try:
            await ws.send_json(payload)
        except Exception as e:
            print(f"[BROADCAST ERROR] {e}", flush=True)
            await unregister(ws)
