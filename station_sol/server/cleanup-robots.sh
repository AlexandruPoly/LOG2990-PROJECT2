#!/bin/bash
# Script to cleanup robot processes when Docker stops (othersie Checksum failed on restart)

echo "[cleanup-robots] Stopping all robot processes..."

# Robot enable flags
ENABLE_ROBOT_1=${ENABLE_ROBOT_1:-0}
ENABLE_ROBOT_2=${ENABLE_ROBOT_2:-0}

# Setup SSH config directory
mkdir -p ~/.ssh.tmp

# Function to cleanup a robot
cleanup_robot() {
    local ROBOT_ID=$1
    local ROBOT_HOST=$2
    local ROBOT_PORT=$3
    local ROBOT_USER=$4
    local ROBOT_PASS=$5
    
    echo ""
    echo "=== Cleaning up ${ROBOT_ID} at ${ROBOT_USER}@${ROBOT_HOST} ==="
    
    # Setup SSH config
    cat > ~/.ssh.tmp/config_cleanup << SSHEOF
Host ${ROBOT_HOST}
    User ${ROBOT_USER}
    Port ${ROBOT_PORT}
    StrictHostKeyChecking no
    ConnectTimeout 5
SSHEOF
    
    # Kill all ROS processes
    if sshpass -p "${ROBOT_PASS}" ssh -F ~/.ssh.tmp/config_cleanup ${ROBOT_HOST} \
        "pkill -9 -f ros2; \
         pkill -9 -f limo_base; \
         pkill -9 -f ydlidar; \
         pkill -9 -f limo_main; \
         pkill -9 -f limo_car; \
         pkill -9 -f cartographer; \
         pkill -9 -f nav2; \
         killall -9 ros2 2>/dev/null || true; \
         echo 'Processes killed'" 2>/dev/null; then
        echo "✓ ${ROBOT_ID} processes cleaned"
    else
        echo "✗ Could not connect to ${ROBOT_ID} for cleanup (robot may be offline)"
    fi
}

# Cleanup robot 1 if enabled
if [ "$ENABLE_ROBOT_1" == "1" ]; then
    cleanup_robot "limo1" \
        "${ROBOT_SSH_HOST_1:-lm1335.local}" \
        "${ROBOT_SSH_PORT_1:-22}" \
        "${ROBOT_SSH_USER_1:-equipe202}" \
        "${ROBOT_SSH_PASS:-h2025!}"
fi

# Cleanup robot 2 if enabled
if [ "$ENABLE_ROBOT_2" == "1" ]; then
    cleanup_robot "limo2" \
        "${ROBOT_SSH_HOST_2:-lm1167.local}" \
        "${ROBOT_SSH_PORT_2:-22}" \
        "${ROBOT_SSH_USER_2:-equipe102}" \
        "${ROBOT_SSH_PASS:-h2025!}"
fi

echo ""
echo "[cleanup-robots] Cleanup complete"
