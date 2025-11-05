#!/usr/bin/env bash
set -e

export DISPLAY=${DISPLAY:-:1}

# 1) X virtuel 1920x1080
Xvfb ${DISPLAY} -screen 0 1920x1080x24 &
sleep 0.5

# 2) WM léger
fluxbox &
sleep 0.5

# 3) VNC + noVNC
x11vnc -display ${DISPLAY} -forever -shared -nopw -rfbport 5900 -quiet &
websockify --web=/usr/share/novnc/ 6080 localhost:5900 &

# 4) ROS 2 + build colcon (sur /ws/src monté par compose)
source /opt/ros/humble/setup.sh
rosdep init || true
rosdep update || true
rosdep install --from-paths src --ignore-src -r -i -y --rosdistro humble || true

colcon build --cmake-args -DBUILD_TESTING=ON --symlink-install || true
source /ws/install/setup.sh

# 5) Launch (GUI rendue dans l’écran virtuel VNC)
exec ros2 launch limo_main limo_sim_dev.launch.py
