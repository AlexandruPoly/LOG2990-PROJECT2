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

# Station au Sol
PC_IP=$(hostname -I | awk '{print $1}')
echo "PC IP Address: ${PC_IP}"

# Start Zenoh bridge on station (router mode, listening for robot connections)
# Disable timestamping to handle clock skew with robots
if command -v zenoh-bridge-ros2dds &> /dev/null; then
    # Kill any existing zenoh bridge
    pkill -9 -f zenoh-bridge-ros2dds 2>/dev/null || true
    sleep 1
    
    # Create zenoh config file - disable timestamping entirely to avoid clock skew issues
    cat > /tmp/zenoh_config.json5 << 'ZENOHCFG'
{
    timestamping: {
        enabled: false
    },
    plugins: {
        ros2dds: {
            domain: 169
        }
    }
}
ZENOHCFG
    
    echo "[Zenoh] Starting Zenoh bridge on station (listening on port 7447)..."
    # Start Zenoh bridge in background with config file
    nohup zenoh-bridge-ros2dds \
        -c /tmp/zenoh_config.json5 \
        -l tcp/0.0.0.0:7447 \
        > /tmp/zenoh_bridge_station.log 2>&1 &
    ZENOH_PID=$!
    echo "[Zenoh] Station Zenoh bridge started with PID $ZENOH_PID"
    
    # Update trap to also kill zenoh
    trap "echo '[Zenoh] Stopping Zenoh bridge...'; kill $ZENOH_PID 2>/dev/null; /app/cleanup-robots.sh; exit 0" SIGTERM SIGINT
else
    echo "[Zenoh] Warning: zenoh-bridge-ros2dds not found - robots won't be able to bridge topics"
fi

# Setup SSH multiplexing directory
mkdir -p /tmp/ssh-sockets
mkdir -p ~/.ssh.tmp

# Install  Zenoh on robot
setup_zenoh_on_robot() {
    local ROBOT_HOST=$1
    local ROBOT_USER=$2
    local ROBOT_PASS=$3
    local ROBOT_DOMAIN_ID=$4
    local PC_IP=$5
    
    echo "Setting up Zenoh on ${ROBOT_HOST}..."


    
    # Start Zenoh bridge in background
    echo "Starting Zenoh bridge on ${ROBOT_HOST} connecting to ${PC_IP}:7447..."
    sshpass -p "${ROBOT_PASS}" ssh -F ~/.ssh.tmp/config ${ROBOT_HOST} \
        "source /opt/ros/humble/setup.bash && \
         source ~/.bashrc && \
         export RMW_IMPLEMENTATION=rmw_cyclonedds_cpp && \
         export ROS_DOMAIN_ID=${ROBOT_DOMAIN_ID} && \
         sh -c 'nohup zenoh-bridge-ros2dds -e tcp/${PC_IP}:7447 > /tmp/zenoh_bridge.log 2>&1 </dev/null & echo \$! > /tmp/zenoh_bridge.pid'"
        
    echo "DOMAIN_ID for ${ROBOT_HOST}: ${ROBOT_DOMAIN_ID}"
    sleep 3  # Wait for zenoh to start
    
    # Verify zenoh is running
    ZENOH_RUNNING=$(sshpass -p "${ROBOT_PASS}" ssh -F ~/.ssh.tmp/config ${ROBOT_HOST} \
        "ps aux | grep zenoh-bridge-ros2dds | grep -v grep | wc -l")
    if [ "$ZENOH_RUNNING" -gt "0" ]; then
        echo "✓ Zenoh bridge confirmed running on ${ROBOT_HOST}"
    else
        echo "✗ WARNING: Zenoh bridge may not have started on ${ROBOT_HOST}"
        echo "  Check /tmp/zenoh_bridge.log on robot for errors"
    fi
}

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
    
    # Kill any existing ROS processes for this robot FIRST (before starting Zenoh)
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
    # sshpass -p "${ROBOT_PASS}" ssh -t -F ~/.ssh.tmp/config ${ROBOT_HOST} \
    #     "bash -i -c 'cd ~/INF3995-102/sim/project_ws && rm -rf build/limo_msgs && colcon build --symlink-install --allow-overriding limo_msgs && source install/setup.bash'" 2>&1 | grep -E "(Summary|Starting|Finished|packages|WARNING|ERROR)" || true
    
    # Start the robot nodes with explicit namespace (don't rely on .bashrc alias)
    echo "Starting ${ROBOT_ID} nodes with namespace:=${ROBOT_ID}..."
    sshpass -p "${ROBOT_PASS}" ssh -F ~/.ssh.tmp/config ${ROBOT_HOST} \
        "bash -c 'sudo chmod 666 /dev/ttyTHS1 && \
         cd ~/INF3995-102/sim/project_ws && \
         source /opt/ros/humble/setup.bash && \
         source install/setup.bash && \
         export RMW_IMPLEMENTATION=rmw_cyclonedds_cpp && \
         export ROS_DOMAIN_ID=$((169 + ROBOT_NUM)) && \
         nohup ros2 launch limo_main limo_bringup.launch.py namespace:=${ROBOT_ID} > /tmp/${ROBOT_ID}_ros2.log 2>&1 </dev/null &' && exit" &
    
    echo "✓ ${ROBOT_ID} nodes starting in background with namespace:=${ROBOT_ID}"
    echo "  Log file: /tmp/${ROBOT_ID}_ros2.log"
    
    # Setup Zenoh bridge on the robot AFTER ROS nodes are starting
    # This ensures Zenoh isn't killed by the cleanup and can discover ROS nodes
    # limo1 uses DOMAIN_ID 170, limo2 uses DOMAIN_ID 171
    sleep 5  # Wait for ROS nodes to start
    local ROBOT_DOMAIN_ID=$((169 + ROBOT_NUM))
    setup_zenoh_on_robot "${ROBOT_HOST}" "${ROBOT_USER}" "${ROBOT_PASS}" "${ROBOT_DOMAIN_ID}" "${PC_IP}"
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
