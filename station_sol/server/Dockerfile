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



# --
# --- VNC / noVNC stack (X virtuel + VNC + noVNC) ---
RUN apt-get update && apt-get install -y \
    xvfb x11vnc fluxbox websockify novnc \
 && ln -s /usr/share/novnc/vnc.html /usr/share/novnc/index.html

# Script d'entrée VNC (lance X virtuel + WM + VNC + noVNC + ta launch ROS2)
RUN bash -lc 'cat >/usr/local/bin/start-vnc.sh << "EOF"\n\
#!/usr/bin/env bash\n\
set -e\n\
export DISPLAY=:1\n\

# 1) Serveur X virtuel 1920x1080, profondeur 24\n\
Xvfb ${DISPLAY} -screen 0 1920x1080x24 &\n\

# 2) Window manager léger pour les fenêtres X\n\
fluxbox &\n\

# 3) VNC server (pas de mot de passe, DEV seulement)\n\
x11vnc -display ${DISPLAY} -forever -shared -nopw -rfbport 5900 -quiet &\n\
# 4) noVNC sur :6080 (websocket) qui proxifie vers :5900\n\
websockify --web=/usr/share/novnc/ 6080 localhost:5900 &\n\
# 5) Ta pile ROS2 / build / launch\n\
source /opt/ros/humble/setup.sh\n\
cd /ws\n\
rosdep init || true; rosdep update || true\n\
rosdep install --from-paths src --ignore-src -r -i -y --rosdistro humble || true\n\
colcon build --cmake-args -DBUILD_TESTING=ON --symlink-install || true\n\
source /ws/install/setup.sh\n\
# Lance la simulation (GUI s’affiche dans le X virtuel)\n\
exec ros2 launch limo_main limo_sim_dev.launch.py\n\
EOF\n\
chmod +x /usr/local/bin/start-vnc.sh'
