#!/bin/bash
set -e

source /opt/ros/humble/setup.bash
cd /app

/app/gen_ws_types.sh &

echo "[start.sh] Starting server..."
exec uvicorn main:app --host 0.0.0.0 --port 8000 --reload