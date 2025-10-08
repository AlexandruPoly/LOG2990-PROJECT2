#!/bin/bash
set -e

# Source ROS2 environment
source /opt/ros/humble/setup.bash

# Go to app folder
cd /app

# Setup fresh database
echo "Setting up database..."
python3 -m database.setup_db

# Start log_collector in background
echo "Starting log_collector..."
python3 log_collector.py &

# Start FastAPI server
echo "Starting server..."
exec uvicorn main:app --host 0.0.0.0 --port 8000 --reload