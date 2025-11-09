from websocket.factory import make_simple_ws_router

logs_ws_router = make_simple_ws_router("/ws/logs", "logs")
robots_ws_router = make_simple_ws_router("/ws/robots", "robots")
maps_ws_router = make_simple_ws_router("/ws/maps", "maps")