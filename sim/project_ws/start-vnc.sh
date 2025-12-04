#!/usr/bin/env bash
set -e

export DISPLAY=${DISPLAY:-:1}

# Trap signals to ensure clean shutdown
trap 'echo "Shutting down..."; kill $(jobs -p) 2>/dev/null; exit 0' SIGTERM SIGINT

echo "Starting VNC services..."

# Clean up any stale X lock files
rm -f /tmp/.X1-lock /tmp/.X11-unix/X1 2>/dev/null || true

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
    echo "ERROR: websockify failed to start"
    exit 1
fi

echo "VNC services started (noVNC on port 6080)"

# 5) ROS 2 workspace setup
# Resolve workspace directory: prefer /ws (in container), fallback to script dir or CWD if they look like a colcon workspace
WS_DIR_DEFAULT="/ws"
if [ -d "${WS_DIR_DEFAULT}" ]; then
    WS_DIR="${WS_DIR_DEFAULT}"
else
    SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
    if [ -d "${SCRIPT_DIR}/src" ] || [ -f "${SCRIPT_DIR}/install/setup.sh" ]; then
        WS_DIR="${SCRIPT_DIR}"
    elif [ -d "./src" ] || [ -f "./install/setup.sh" ]; then
        WS_DIR="$(pwd)"
    else
        echo "ERROR: Could not locate ROS 2 workspace. Tried: ${WS_DIR_DEFAULT}, ${SCRIPT_DIR}, $(pwd)"
        exit 1
    fi
fi

cd "${WS_DIR}"
source /opt/ros/humble/setup.sh

need_rebuild=false

# Conditions to trigger a rebuild:
#  - install/setup.sh missing
#  - known package footprints missing in install
#  - broken symlinks (likely from previous --symlink-install without build volume)
if [ ! -f "${WS_DIR}/install/setup.sh" ]; then
    need_rebuild=true
else
    # Check for broken symlinks which indicate stale install
    if find "${WS_DIR}/install" -xtype l -mindepth 1 -print -quit 2>/dev/null | grep -q .; then
        echo "INFO: Detected broken symlinks in install -> rebuild needed"
        need_rebuild=true
    else
        # Check a set of expected packages if present in src
        expected_pkgs=(limo_car limo_description limo_msgs limo_base limo_main \
                       ros_gz_example_application ros_gz_example_bringup \
                       ros_gz_example_description ros_gz_example_gazebo \
                       ydlidar_ros2_driver)
        for pkg in "${expected_pkgs[@]}"; do
            if [ -d "${WS_DIR}/src" ] && find "${WS_DIR}/src" -name package.xml -exec grep -l ">${pkg}<" {} + >/dev/null 2>&1; then
                if [ ! -d "${WS_DIR}/install/${pkg}/share/${pkg}" ]; then
                    echo "INFO: Missing install for package '${pkg}' -> rebuild needed"
                    need_rebuild=true
                    break
                fi
            fi
        done
    fi
fi

# Additional integrity checks: count packages vs installed share dirs, local_setup.sh presence
if [ "$need_rebuild" = false ]; then
    if [ -d "${WS_DIR}/src" ]; then
        pkg_xml_count=$(grep -Rl "<package>" "${WS_DIR}/src"/ 2>/dev/null | wc -l || echo 0)
        share_pkg_count=$(find "${WS_DIR}/install" -maxdepth 3 -type f -name package.xml 2>/dev/null | wc -l || echo 0)
        if [ "$pkg_xml_count" -gt 0 ] && [ "$share_pkg_count" -lt "$pkg_xml_count" ]; then
            echo "INFO: Package count mismatch (src=$pkg_xml_count install=$share_pkg_count) -> rebuild needed"
            need_rebuild=true
        fi
    fi
fi

if [ "$need_rebuild" = false ]; then
    # Verify local_setup.sh exists for a sample of expected packages
    critical_pkgs=(limo_main limo_car limo_description limo_msgs limo_base)
    for cpkg in "${critical_pkgs[@]}"; do
        if [ -d "${WS_DIR}/src" ] && find "${WS_DIR}/src" -name package.xml -exec grep -l ">${cpkg}<" {} + >/dev/null 2>&1; then
            if [ ! -f "${WS_DIR}/install/${cpkg}/share/${cpkg}/local_setup.sh" ]; then
                echo "INFO: Missing local_setup.sh for ${cpkg} -> rebuild needed"
                need_rebuild=true
                break
            fi
        fi
    done
fi

if [ "$need_rebuild" = true ] || [ "${FORCE_REBUILD_WS:-}" = "1" ]; then
    echo "Building ROS 2 workspace (clean build)..."
    rosdep update || true
    rosdep install --from-paths src --ignore-src -r -i -y --rosdistro humble || true
    # Full clean to avoid residue
    rm -rf "${WS_DIR}/build" "${WS_DIR}/log" "${WS_DIR}/install" 2>/dev/null || true
    colcon build --cmake-args -DBUILD_TESTING=ON
    echo "Workspace built successfully"
else
    echo "Using pre-built workspace"
fi

source "${WS_DIR}/install/setup.sh"

# 6) Launch ROS 2 in background (NOT exec)
echo "Starting ROS 2 simulation..."
ros2 launch limo_main limo_sim_dev.launch.py &
ROS_PID=$!

# 7) Launch RViz2 after a short delay for ROS to initialize
sleep 5
echo "Starting RViz2..."
rviz2 &
RVIZ_PID=$!

# Wait for ROS process or signals
# Keep container alive even if ROS crashes
wait $ROS_PID || {
    echo "WARNING: ROS launch exited, but keeping VNC services alive..."
    # Keep container running with VNC services
    tail -f /dev/null
}
