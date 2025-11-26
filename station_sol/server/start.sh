#!/bin/bash
set -e

if [ -f /opt/ros/humble/setup.bash ]; then
	echo "[start.sh] Sourcing /opt/ros/humble/setup.bash"
	source /opt/ros/humble/setup.bash
else
	echo "[start.sh] Warning: /opt/ros/humble/setup.bash not found" >&2
fi

if [ -f /ws/install/setup.bash ]; then
	echo "[start.sh] Sourcing /ws/install/setup.bash"
	source /ws/install/setup.bash
else
	echo "[start.sh] Warning: /ws/install/setup.bash not found; custom messages may be unavailable" >&2
fi
cd /app

/app/gen_ws_types.sh &

echo "[start.sh] Starting server..."
exec uvicorn main:app --host 0.0.0.0 --port 8000 --reload