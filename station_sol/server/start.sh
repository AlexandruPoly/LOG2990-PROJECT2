#!/bin/bash
set -e
source /opt/ros/humble/setup.bash
cd /app

echo "[start.sh] Starting server..."
exec uvicorn main:app --host 0.0.0.0 --port 8000 --reload