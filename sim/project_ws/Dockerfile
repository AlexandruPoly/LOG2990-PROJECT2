# FROM ubuntu:22.04
# ENV DEBIAN_FRONTEND=noninteractive TZ=Etc/UTC LANG=C.UTF-8 ROS_DISTRO=humble

# # Base + X11/GL
# RUN apt-get update && apt-get install -y --no-install-recommends \
#     software-properties-common curl wget gnupg lsb-release ca-certificates locales \
#     build-essential git cmake python3-pip python3-argcomplete \
#     libx11-6 libxext6 libxi6 libxrender1 libxrandr2 libgl1-mesa-dri libglu1-mesa mesa-utils \
#  && add-apt-repository -y universe \
#  && locale-gen en_US.UTF-8 && update-locale LANG=en_US.UTF-8 \
#  && rm -rf /var/lib/apt/lists/*

# # Dépôts ROS 2 + OSRF (⚠ ubuntu-stable + main)
# RUN curl -sSL https://raw.githubusercontent.com/ros/rosdistro/master/ros.key \
#       | gpg --dearmor -o /usr/share/keyrings/ros-archive-keyring.gpg && \
#     echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/ros-archive-keyring.gpg] \
#     http://packages.ros.org/ros2/ubuntu $(. /etc/os-release && echo $UBUNTU_CODENAME) main" \
#       > /etc/apt/sources.list.d/ros2.list && \
#     curl -sSL https://packages.osrfoundation.org/gazebo.key \
#       | gpg --dearmor -o /usr/share/keyrings/gazebo-archive-keyring.gpg && \
#     echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/gazebo-archive-keyring.gpg] \
#     http://packages.osrfoundation.org/gazebo/ubuntu-stable $(. /etc/os-release && echo $UBUNTU_CODENAME) main" \
#       > /etc/apt/sources.list.d/gazebo-stable.list

# # ROS 2 + ros_gz
# RUN apt-get update && apt-get install -y --no-install-recommends \
#     ros-humble-desktop ros-humble-ros-gz \
#  && rm -rf /var/lib/apt/lists/*

# # ✅ GUI/Sim Gazebo: Fortress (meta) → variantes *6 → gz v8 → gz v7
# RUN set -eux; apt-get update; \
#   if apt-cache show ignition-fortress >/dev/null 2>&1; then \
#       apt-get install -y --no-install-recommends ignition-fortress; \
#       echo 'export GZ_VERSION=fortress' > /etc/profile.d/gz.sh; \
#   elif apt-cache show ignition-gazebo6 >/dev/null 2>&1; then \
#       apt-get install -y --no-install-recommends ignition-gazebo6 ignition-gui6 ignition-tools; \
#       echo 'export GZ_VERSION=fortress' > /etc/profile.d/gz.sh; \
#   elif apt-cache show gz-sim8 >/dev/null 2>&1; then \
#       apt-get install -y --no-install-recommends gz-sim8 gz-gui8 gz-tools; \
#   elif apt-cache show gz-sim7 >/dev/null 2>&1; then \
#       apt-get install -y --no-install-recommends gz-sim7 gz-gui7 gz-tools; \
#   else \
#       echo '❌ Aucun paquet GUI/Sim Gazebo détecté (OSRF jammy)'; exit 1; \
#   fi; \
#   rm -rf /var/lib/apt/lists/*

# # Outils ROS via pip + Empy<4 (compat Humble)
# RUN python3 -m pip install --upgrade pip && \
#     python3 -m pip install "empy<4" vcstool colcon-common-extensions rosdep --no-cache-dir

# WORKDIR /ws

FROM ubuntu:22.04
ENV DEBIAN_FRONTEND=noninteractive TZ=Etc/UTC LANG=C.UTF-8 ROS_DISTRO=humble

# Base + X11/GL
RUN apt-get update && apt-get install -y --no-install-recommends \
    software-properties-common curl wget gnupg lsb-release ca-certificates locales \
    build-essential git cmake python3-pip python3-argcomplete \
    libx11-6 libxext6 libxi6 libxrender1 libxrandr2 libgl1-mesa-dri libglu1-mesa mesa-utils \
 && add-apt-repository -y universe \
 && locale-gen en_US.UTF-8 && update-locale LANG=en_US.UTF-8 \
 && rm -rf /var/lib/apt/lists/*

# Dépôts ROS 2 + OSRF
RUN curl -sSL https://raw.githubusercontent.com/ros/rosdistro/master/ros.key \
      | gpg --dearmor -o /usr/share/keyrings/ros-archive-keyring.gpg && \
    echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/ros-archive-keyring.gpg] \
    http://packages.ros.org/ros2/ubuntu $(. /etc/os-release && echo $UBUNTU_CODENAME) main" \
      > /etc/apt/sources.list.d/ros2.list && \
    curl -sSL https://packages.osrfoundation.org/gazebo.key \
      | gpg --dearmor -o /usr/share/keyrings/gazebo-archive-keyring.gpg && \
    echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/gazebo-archive-keyring.gpg] \
    http://packages.osrfoundation.org/gazebo/ubuntu-stable $(. /etc/os-release && echo $UBUNTU_CODENAME) main" \
      > /etc/apt/sources.list.d/gazebo-stable.list

# ROS 2 + ros_gz
RUN apt-get update && apt-get install -y --no-install-recommends \
    ros-humble-desktop ros-humble-ros-gz \
 && rm -rf /var/lib/apt/lists/*

# Gazebo GUI/Sim (Fortress → ign6 → gz v8 → gz v7)
RUN set -eux; apt-get update; \
  if apt-cache show ignition-fortress >/dev/null 2>&1; then \
      apt-get install -y --no-install-recommends ignition-fortress; \
      echo 'export GZ_VERSION=fortress' > /etc/profile.d/gz.sh; \
  elif apt-cache show ignition-gazebo6 >/dev/null 2>&1; then \
      apt-get install -y --no-install-recommends ignition-gazebo6 ignition-gui6 ignition-tools; \
      echo 'export GZ_VERSION=fortress' > /etc/profile.d/gz.sh; \
  elif apt-cache show gz-sim8 >/dev/null 2>&1; then \
      apt-get install -y --no-install-recommends gz-sim8 gz-gui8 gz-tools; \
  elif apt-cache show gz-sim7 >/dev/null 2>&1; then \
      apt-get install -y --no-install-recommends gz-sim7 gz-gui7 gz-tools; \
  else \
      echo '❌ Aucun paquet GUI/Sim Gazebo détecté (OSRF jammy)'; exit 1; \
  fi; \
  rm -rf /var/lib/apt/lists/*

# Outils ROS via pip + Empy<4 (compat Humble)
RUN python3 -m pip install --upgrade pip && \
    python3 -m pip install "empy<4" vcstool colcon-common-extensions rosdep --no-cache-dir

# --- VNC / noVNC stack pour la SIM ---
RUN apt-get update && apt-get install -y --no-install-recommends \
    xvfb x11vnc fluxbox websockify novnc \
 && ln -s /usr/share/novnc/vnc.html /usr/share/novnc/index.html \
 && rm -rf /var/lib/apt/lists/*

# Script d'entrée: X virtuel + VNC + build + launch
RUN cat >/usr/local/bin/start-vnc.sh <<'EOF' && \
    chmod +x /usr/local/bin/start-vnc.sh
#!/usr/bin/env bash
set -e
export DISPLAY=${DISPLAY:-:1}
XSOCK="/tmp/.X11-unix/X${DISPLAY#:}"

# 1) X virtuel + WM + VNC + noVNC
Xvfb ${DISPLAY} -screen 0 1920x1080x24 &
# attendre que le serveur X soit prêt
for i in $(seq 1 50); do
    if [ -S "$XSOCK" ]; then break; fi
    sleep 0.2
done

fluxbox &

# démarrer x11vnc après disponibilité du display
x11vnc -display ${DISPLAY} -forever -shared -nopw -rfbport 5900 -quiet &
# attendre que le port VNC réponde avant de lancer websockify
for i in $(seq 1 50); do
    (exec 3<>/dev/tcp/127.0.0.1/5900) >/dev/null 2>&1 && break
    sleep 0.2
done

websockify --web=/usr/share/novnc/ 6080 localhost:5900 &

# 2) Build + launch ROS 2
source /opt/ros/humble/setup.sh
cd /ws
rosdep init || true; rosdep update || true
rosdep install --from-paths src --ignore-src -r -i -y --rosdistro humble || true
colcon build --cmake-args -DBUILD_TESTING=ON --symlink-install || true
source /ws/install/setup.sh

# 3) Lance la sim (GUI dans l'écran virtuel)
exec ros2 launch limo_main limo_sim_dev.launch.py
EOF
