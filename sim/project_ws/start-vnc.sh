#!/usr/bin/env bash
set -e

export DISPLAY=${DISPLAY:-:1}

# Trap signals to ensure clean shutdown
trap 'echo "🛑 Shutting down..."; kill $(jobs -p) 2>/dev/null; exit 0' SIGTERM SIGINT

echo "🚀 Starting VNC services..."

# 1) X virtuel 1920x1080
Xvfb ${DISPLAY} -screen 0 1920x1080x24 &
XVFB_PID=$!
sleep 1

# 2) WM léger
fluxbox &
FLUXBOX_PID=$!
sleep 1

# 3) VNC server
x11vnc -display ${DISPLAY} -forever -shared -nopw -rfbport 5900 -quiet &
X11VNC_PID=$!
sleep 1

# 4) noVNC websocket proxy
websockify --web=/usr/share/novnc/ 6080 localhost:5900 &
WEBSOCKIFY_PID=$!
sleep 2

# Verify VNC services are running
if ! ps -p $WEBSOCKIFY_PID > /dev/null; then
    echo "❌ ERROR: websockify failed to start"
    exit 1
fi

echo "✅ VNC services started (noVNC on port 6080)"

# 5) ROS 2 workspace setup
cd /ws
source /opt/ros/humble/setup.sh

# Only rebuild if workspace doesn't exist or key packages are missing
if [ ! -f "/ws/install/setup.sh" ] || [ ! -d "/ws/install/limo_main" ]; then
    echo "🔧 Building ROS 2 workspace (first run or incomplete build)..."
    rosdep update || true
    rosdep install --from-paths src --ignore-src -r -i -y --rosdistro humble || true
    colcon build --cmake-args -DBUILD_TESTING=ON --symlink-install
    echo "✅ Workspace built successfully"
else
    echo "✅ Using pre-built workspace"
fi

source /ws/install/setup.sh

# 6) Launch ROS 2 in background (NOT exec)
echo "🤖 Starting ROS 2 simulation..."
ros2 launch limo_main limo_sim_dev.launch.py &
ROS_PID=$!

# Wait for ROS process or signals
# Keep container alive even if ROS crashes
wait $ROS_PID || {
    echo "⚠️ ROS launch exited, but keeping VNC services alive..."
    # Keep container running with VNC services
    tail -f /dev/null
}
