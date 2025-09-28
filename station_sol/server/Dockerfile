# FROM ubuntu:22.04
FROM public.ecr.aws/lts/ubuntu:22.04

ARG DEBIAN_FRONTEND=noninteractive

# Install base deps
RUN apt update && apt upgrade -y && \
    apt install -y python3 python3-pip curl gnupg lsb-release

# --- Install ROS2 Humble ---
RUN apt update && apt install -y software-properties-common
RUN curl -sSL https://raw.githubusercontent.com/ros/rosdistro/master/ros.key -o /usr/share/keyrings/ros-archive-keyring.gpg
RUN echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/ros-archive-keyring.gpg] \
    http://packages.ros.org/ros2/ubuntu $(. /etc/os-release && echo $UBUNTU_CODENAME) main" \
    | tee /etc/apt/sources.list.d/ros2.list > /dev/null

RUN apt update && apt install -y ros-humble-desktop

# --- Python deps for FastAPI server ---
WORKDIR /app
COPY requirements.txt .
RUN pip3 install --no-cache-dir -r requirements.txt

COPY . .

RUN chmod +x /app/start.sh

# ------------------------
# Set environment variables for ROS2
# ------------------------
# This ensures 'ros2' command works in every shell
ENV ROS_DISTRO=humble
ENV ROS_DOMAIN_ID=169
ENV ROS_LOCALHOST_ONLY=0
SHELL ["/bin/bash", "-c"]
RUN echo "source /opt/ros/humble/setup.bash" >> /root/.bashrc

#CMD ["/app/start.sh"]
