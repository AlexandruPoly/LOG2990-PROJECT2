# Robot SSH Connection Guide

## Quick Start

### 1. Configure your robot connection
```bash
# Copy the example environment file
cp .env.example .env

# Edit with your robot hostname (e.g., lm1326.local)
nano .env
```

### 2. Start services with automatic robot connection test
```bash
# Start labo profile - it will test robot connection on startup
docker compose --profile labo up -d

# Check logs to see connection status
docker compose logs server_labo
```

## Usage Options

### Option 1: Auto-test on startup (Default)
The `server_labo` service automatically tests robot connectivity when it starts:
```bash
docker compose --profile labo up -d
# ✅ Will show robot connection status in logs
```

### Option 2: Interactive SSH session
Open an interactive SSH terminal to the robot:
```bash
docker compose run --rm robot_ssh_connect
# This opens an interactive shell on the robot
```

### Option 3: Manual SSH from running container
Execute SSH commands from the server container:
```bash
# One-time command
docker compose exec server_labo ssh equipe102@lm1326.local "ros2 node list"

# Interactive session
docker compose exec server_labo ssh equipe102@lm1326.local
```

### Option 4: Direct connection from host
Use the helper script:
```bash
./connect-robot.sh
```

## Environment Variables

Set these in your `.env` file:

```bash
# Robot connection
ROBOT_SSH_HOST=lm1326.local    # Your robot's hostname
ROBOT_SSH_PORT=22              # SSH port (usually 22)
ROBOT_SSH_USER=equipe102       # SSH username
ROBOT_SSH_PASS=h2025!          # SSH password

# ROS configuration
ROS_DOMAIN_ID=169
ROS_LOCALHOST_ONLY=0
RMW_IMPLEMENTATION=rmw_fastrtps_cpp
```

## Profile Guide

- `--profile labo`: Run server with robot support (auto-tests connection)
- `--profile robot-connect`: Interactive SSH session to robot
- `--profile sim` or `--profile vnc`: Run simulation (don't mix with labo)

## Troubleshooting

### Can't resolve lm*.local hostname
Make sure you're on the same network as the robot. The `.local` domain uses mDNS/Avahi.

### Connection timeout
Check that:
1. Robot is powered on
2. You're on the same network
3. Hostname is correct in `.env`

### Permission denied
The default setup uses password authentication (`h2025!`). SSH keys are mounted but may need proper setup on the robot.
