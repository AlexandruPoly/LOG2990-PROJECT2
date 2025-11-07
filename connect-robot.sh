#!/bin/bash
# Helper script to connect to the robot via SSH

set -e

# Load environment variables
if [ -f .env ]; then
    export $(cat .env | grep -v '^#' | xargs)
fi

ROBOT_SSH_HOST=${ROBOT_SSH_HOST:-lm1326.local}
ROBOT_SSH_PORT=${ROBOT_SSH_PORT:-22}
ROBOT_SSH_USER=${ROBOT_SSH_USER:-equipe102}

echo "🤖 Connecting to robot at ${ROBOT_SSH_USER}@${ROBOT_SSH_HOST}:${ROBOT_SSH_PORT}"

# Check if SSH key exists
if [ -f ~/.ssh/id_rsa ] || [ -f ~/.ssh/id_ed25519 ]; then
    echo "✅ Using SSH key authentication"
    ssh -p ${ROBOT_SSH_PORT} ${ROBOT_SSH_USER}@${ROBOT_SSH_HOST}
else
    echo "⚠️  No SSH key found. Using password authentication"
    echo "💡 Tip: Set up SSH keys for easier connection:"
    echo "   ssh-keygen -t ed25519"
    echo "   ssh-copy-id -p ${ROBOT_SSH_PORT} ${ROBOT_SSH_USER}@${ROBOT_SSH_HOST}"
    echo "   Example: ssh-copy-id -p 22 equipe102@lm0102.local"
    ssh -p ${ROBOT_SSH_PORT} ${ROBOT_SSH_USER}@${ROBOT_SSH_HOST}
fi
