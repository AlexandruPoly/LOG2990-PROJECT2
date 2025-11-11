#!/usr/bin/env bash
set -e

echo "⚙️ Generating WebSocket TypeScript types..."
pydantic2ts \
  --module websocket.schemas \
  --output /shared_types/websocket.d.ts

echo "✅ Generated: /shared_types/websocket.d.ts"