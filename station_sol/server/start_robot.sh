#!/bin/bash
set -e

# Load ROS2 environment
source /opt/ros/humble/setup.bash

# Go to app folder
cd /app

# Run robot node
exec python3 robot_node.py