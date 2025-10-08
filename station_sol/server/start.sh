#!/bin/bash
set -e
source /opt/ros/humble/setup.bash
cd /app

#echo "[start.sh] Setting up database..."
#python3 -m database.setup_db

echo "[start.sh] Starting FastAPI + ROS + LogCollector..."
exec uvicorn main:app --host 0.0.0.0 --port 8000 --reload