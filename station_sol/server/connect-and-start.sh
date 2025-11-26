#!/bin/bash
set -e

echo "[connect-and-start] Starting server with robot connection..."

# Source ROS environment
source /opt/ros/humble/setup.bash
if [ -f /ws/install/setup.bash ]; then
    echo "[connect-and-start] Sourcing /ws/install/setup.bash"
    source /ws/install/setup.bash
else
    echo "[connect-and-start] Warning: /ws/install/setup.bash not found; custom messages may be unavailable" >&2
fi

# SSH connection parameters from environment
ROBOT_HOST=${ROBOT_SSH_HOST:-lmXXXX.local}
ROBOT_USER=${ROBOT_SSH_USER:-equipe102}
ROBOT_PORT=${ROBOT_SSH_PORT:-22}
ROBOT_PASS=${ROBOT_SSH_PASS:-h2025!}

# Test robot connectivity and establish persistent connection
echo "Connecting to ${ROBOT_USER}@${ROBOT_HOST}..."

# Use sshpass for automatic password authentication
if command -v sshpass >/dev/null 2>&1; then
    echo "Attempting automatic SSH connection with password..."
    if sshpass -p "${ROBOT_PASS}" ssh -o StrictHostKeyChecking=no -o ConnectTimeout=5 -p ${ROBOT_PORT} ${ROBOT_USER}@${ROBOT_HOST} "echo 'Robot connected!' && hostname && uname -a"; then
        echo "Robot connection successful!"
        
        # Keep a persistent SSH connection in the background (multiplexing control socket)
        echo "Establishing persistent SSH connection..."
        mkdir -p /tmp/ssh-sockets
        
        # Create SSH config to use the control socket
        mkdir -p ~/.ssh.tmp
        cat > ~/.ssh.tmp/config << SSHEOF
Host ${ROBOT_HOST}
    ControlMaster auto
    ControlPath /tmp/ssh-sockets/%r@%h:%p
    ControlPersist yes
    User ${ROBOT_USER}
    Port ${ROBOT_PORT}
    StrictHostKeyChecking no
SSHEOF
        
        # Establish the master connection
        sshpass -p "${ROBOT_PASS}" ssh -F ~/.ssh.tmp/config \
            -fN ${ROBOT_HOST} || true
        echo "Persistent SSH connection established!"
        echo "You can now SSH instantly: docker compose exec server_labo ssh -F ~/.ssh.tmp/config ${ROBOT_HOST}"
    else
        echo "WARNING: Could not connect to robot (check if robot is online and credentials are correct)"
        echo "   Hostname: ${ROBOT_HOST}"
        echo "   Username: ${ROBOT_USER}"
    fi
else
    echo " sshpass not installed, skipping automatic connection"
fi

# Start the main application
cd /app
echo "Starting FastAPI server..."
exec uvicorn main:app --host 0.0.0.0 --port 8000 --reload
