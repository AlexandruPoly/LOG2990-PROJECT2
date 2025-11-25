#!/bin/bash
set -e

source /opt/ros/humble/setup.bash
cd /app

# Setup signal handler to cleanup robots on container stop
cleanup() {
    echo "[start.sh] Container stopping, cleaning up robots..."
    /app/cleanup-robots.sh
    exit 0
}
trap cleanup SIGTERM SIGINT

/app/gen_ws_types.sh &

echo "[start.sh] Starting server..."
exec uvicorn main:app --host 0.0.0.0 --port 8000 --reload