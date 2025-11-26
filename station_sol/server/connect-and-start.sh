#!/bin/bash
# Don't use set -e to continue even if robot connection fails

echo "[connect-and-start] Starting server with robot connection..."

# Setup signal handler to cleanup robots on container stop
cleanup() {
    echo "[connect-and-start] Container stopping, cleaning up robots..."
    /app/cleanup-robots.sh
    exit 0
}
trap cleanup SIGTERM SIGINT

# Source ROS environment
source /opt/ros/humble/setup.bash
if [ -f /ws/install/setup.bash ]; then
    echo "[connect-and-start] Sourcing /ws/install/setup.bash"
    source /ws/install/setup.bash
else
    echo "[connect-and-start] Warning: /ws/install/setup.bash not found; custom messages may be unavailable" >&2
fi

# First, cleanup any existing robot processes from previous runs
echo "[connect-and-start] Cleaning up any processes from previous runs..."
/app/cleanup-robots.sh
sleep 2

# Robot enable flags
ENABLE_ROBOT_1=${ENABLE_ROBOT_1:-0}
ENABLE_ROBOT_2=${ENABLE_ROBOT_2:-0}

echo "Robot configuration: ENABLE_ROBOT_1=${ENABLE_ROBOT_1}, ENABLE_ROBOT_2=${ENABLE_ROBOT_2}"

# Setup SSH multiplexing directory
mkdir -p /tmp/ssh-sockets
mkdir -p ~/.ssh.tmp

# Function to connect and start a robot using bashrc aliases
connect_and_start_robot() {
    local ROBOT_NUM=$1
    local ROBOT_ID=$2
    local ROBOT_HOST=$3
    local ROBOT_PORT=$4
    local ROBOT_USER=$5
    local ROBOT_PASS=$6
    
    echo ""
    echo "=== Connecting to ${ROBOT_ID} at ${ROBOT_USER}@${ROBOT_HOST} ==="
    
    # Test connectivity
    if ! sshpass -p "${ROBOT_PASS}" ssh -o StrictHostKeyChecking=no -o ConnectTimeout=5 -p ${ROBOT_PORT} ${ROBOT_USER}@${ROBOT_HOST} "echo '${ROBOT_ID} connected!' && hostname"; then
        echo "✗ Could not connect to ${ROBOT_ID}"
        return 1
    fi
    
    echo "✓ ${ROBOT_ID} connection successful!"
    
    # Setup SSH multiplexing for this robot
    cat >> ~/.ssh.tmp/config << SSHEOF
Host ${ROBOT_HOST}
    ControlMaster auto
    ControlPath /tmp/ssh-sockets/%r@%h:%p
    ControlPersist yes
    User ${ROBOT_USER}
    Port ${ROBOT_PORT}
    StrictHostKeyChecking no

SSHEOF
    
    # Establish persistent connection
    sshpass -p "${ROBOT_PASS}" ssh -F ~/.ssh.tmp/config -fN ${ROBOT_HOST} 2>/dev/null || true
    echo "✓ Persistent SSH connection established for ${ROBOT_ID}"
    
    # Kill any existing ROS processes for this robot (more aggressive cleanup)
    echo "Cleaning up any existing ${ROBOT_ID} processes..."
    sshpass -p "${ROBOT_PASS}" ssh -F ~/.ssh.tmp/config ${ROBOT_HOST} \
        "pkill -9 -f ros2 2>/dev/null || true; \
         pkill -9 -f limo_base 2>/dev/null || true; \
         pkill -9 -f ydlidar 2>/dev/null || true; \
         pkill -9 -f limo_main 2>/dev/null || true; \
         pkill -9 -f limo_car 2>/dev/null || true; \
         pkill -9 -f cartographer 2>/dev/null || true; \
         pkill -9 -f nav2 2>/dev/null || true; \
         pkill -9 -f python3 2>/dev/null || true; \
         killall -9 ros2 2>/dev/null || true; \
         killall -9 bash 2>/dev/null || true"
    
    # Wait and verify processes are killed
    echo "Waiting for processes to terminate..."
    sleep 5
    
    # Check if any ROS processes are still running
    REMAINING=$(sshpass -p "${ROBOT_PASS}" ssh -F ~/.ssh.tmp/config ${ROBOT_HOST} \
        "ps aux | grep -E 'ros2|limo_|ydlidar|cartographer|nav2' | grep -v grep | wc -l" || echo "0")
    
    if [ "$REMAINING" -gt "0" ]; then
        echo "⚠ Warning: $REMAINING ROS processes still running on ${ROBOT_ID}, forcing cleanup..."
        sshpass -p "${ROBOT_PASS}" ssh -F ~/.ssh.tmp/config ${ROBOT_HOST} \
            "killall -9 -w ros2 limo_base ydlidar_ros2_driver_node 2>/dev/null || true"
        sleep 3
    else
        echo "✓ All processes cleaned successfully"
    fi
    
    # Clean and build the workspace
    echo "Cleaning and building ${ROBOT_ID} workspace..."
    sshpass -p "${ROBOT_PASS}" ssh -t -F ~/.ssh.tmp/config ${ROBOT_HOST} \
        "bash -i -c 'cd ~/INF3995-102/sim/project_ws && rm -rf build/limo_msgs && colcon build --symlink-install --allow-overriding limo_msgs && source install/setup.bash'" 2>&1 | grep -E "(Summary|Starting|Finished|packages|WARNING|ERROR)" || true
    
    # Start the robot nodes using the 'start' alias from .bashrc
    # Using bash -i to get an interactive shell where aliases work
    echo "Starting ${ROBOT_ID} nodes..."
    sshpass -p "${ROBOT_PASS}" ssh -F ~/.ssh.tmp/config ${ROBOT_HOST} \
        "bash -i -c 'nohup bash -i -c start > /tmp/${ROBOT_ID}_ros2.log 2>&1 </dev/null &' && exit" &
    
    echo "✓ ${ROBOT_ID} nodes starting in background"
    echo "  Log file: /tmp/${ROBOT_ID}_ros2.log"
}

# Connect to robot 1 if enabled
if [ "$ENABLE_ROBOT_1" == "1" ]; then
    connect_and_start_robot 1 "limo1" \
        "${ROBOT_SSH_HOST_1:-lm1335.local}" \
        "${ROBOT_SSH_PORT_1:-22}" \
        "${ROBOT_SSH_USER_1:-equipe202}" \
        "${ROBOT_SSH_PASS:-h2025!}"
else
    echo "Robot 1 (limo1) disabled (ENABLE_ROBOT_1=0)"
fi

# Connect to robot 2 if enabled
if [ "$ENABLE_ROBOT_2" == "1" ]; then
    connect_and_start_robot 2 "limo2" \
        "${ROBOT_SSH_HOST_2:-lm1167.local}" \
        "${ROBOT_SSH_PORT_2:-22}" \
        "${ROBOT_SSH_USER_2:-equipe102}" \
        "${ROBOT_SSH_PASS:-h2025!}"
else
    echo "Robot 2 (limo2) disabled (ENABLE_ROBOT_2=0)"
fi

echo ""
echo "=== Robot setup complete ==="

# Start the main application
cd /app
echo "Starting FastAPI server..."
exec uvicorn main:app --host 0.0.0.0 --port 8000 --reload
