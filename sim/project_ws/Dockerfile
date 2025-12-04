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
      echo 'Aucun paquet GUI/Sim Gazebo détecté (OSRF jammy)'; exit 1; \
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

# --- Installation du YDLidar SDK ---
RUN set -e && \
    echo "Installing YDLidar SDK..." && \
    apt-get update && apt-get install -y --no-install-recommends git cmake build-essential && \
    cd /tmp && \
    rm -rf YDLidar-SDK && \
    git clone https://github.com/YDLIDAR/YDLidar-SDK.git && \
    cd YDLidar-SDK && \
    mkdir -p build && cd build && \
    cmake .. && \
    make -j$(nproc) && \
    make install && \
    rm -rf /var/lib/apt/lists/* /tmp/YDLidar-SDK && \
    echo "YDLidar SDK installed successfully."

# --- Nav2 ---
RUN apt-get update && apt-get install -y ros-humble-navigation2 ros-humble-nav2-bringup && rm -rf /var/lib/apt/lists/*

# --- Cartographer ---
RUN apt-get update && apt-get install -y ros-humble-cartographer ros-humble-cartographer-ros && rm -rf /var/lib/apt/lists/*

# --- SLAM Toolbox ---
RUN apt-get update && apt-get install -y ros-humble-slam-toolbox && rm -rf /var/lib/apt/lists/*

# --- CycloneDDS (required for compatibility with Zenoh) ---
RUN apt-get update && apt-get install -y ros-humble-rmw-cyclonedds-cpp && rm -rf /var/lib/apt/lists/*

# Copy the fixed start-vnc.sh script
COPY start-vnc.sh /usr/local/bin/start-vnc.sh
RUN chmod +x /usr/local/bin/start-vnc.sh

WORKDIR /ws

# Copy workspace sources and build message package so the image provides /ws/install
# The named volume `ros_ws_install` will be initialised from this image on first use.
COPY src /ws/src

# Source ROS and build only the message package to generate C typesupport
RUN /bin/bash -lc "source /opt/ros/humble/setup.bash && \
    rosdep update || true && \
    rosdep install --from-paths src --ignore-src -r -y || true && \
    colcon build --packages-select limo_msgs --symlink-install"