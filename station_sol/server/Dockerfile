FROM ubuntu:22.04
ENV DEBIAN_FRONTEND=noninteractive TZ=Etc/UTC LANG=C.UTF-8

# Base
RUN apt-get update && apt-get install -y --no-install-recommends \
    lsb-release wget curl gnupg git python3 python3-pip ca-certificates \
    openssh-client sshpass avahi-utils libnss-mdns \
 && rm -rf /var/lib/apt/lists/*

 # Node.js + json-schema-to-typescript
RUN apt-get update && apt-get install -y curl \
 && curl -fsSL https://deb.nodesource.com/setup_20.x | bash - \
 && apt-get install -y nodejs \
 && npm install -g json-schema-to-typescript
 
# Configure NSS to use mDNS for .local domains
RUN sed -i 's/hosts:.*/hosts:          files mdns4_minimal [NOTFOUND=return] dns mdns4/' /etc/nsswitch.conf

# ROS2 Humble
RUN apt-get update && apt-get install -y --no-install-recommends software-properties-common && \
    curl -sSL https://raw.githubusercontent.com/ros/rosdistro/master/ros.key \
       -o /usr/share/keyrings/ros-archive-keyring.gpg && \
    echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/ros-archive-keyring.gpg] \
    http://packages.ros.org/ros2/ubuntu $(. /etc/os-release && echo $UBUNTU_CODENAME) main" \
       > /etc/apt/sources.list.d/ros2.list && \
        apt-get update && apt-get install -y --no-install-recommends \
            ros-humble-ros-base \
            ros-humble-nav2-msgs \
            ros-humble-rmw-cyclonedds-cpp \
            ros-humble-rmw-fastrtps-cpp \
      unzip \
      wget \
    && rm -rf /var/lib/apt/lists/*

# Install Zenoh Bridge for x86_64 (version 1.6.2 - standalone)
RUN wget --no-check-certificate -O /tmp/zenoh.zip \
    https://github.com/eclipse-zenoh/zenoh-plugin-ros2dds/releases/download/1.6.2/zenoh-plugin-ros2dds-1.6.2-x86_64-unknown-linux-gnu-standalone.zip \
    && unzip -o /tmp/zenoh.zip -d /tmp \
    && mv /tmp/zenoh-bridge-ros2dds /usr/local/bin/zenoh-bridge-ros2dds \
    && chmod +x /usr/local/bin/zenoh-bridge-ros2dds \
    && rm /tmp/zenoh.zip

# Python dependencies
WORKDIR /app
COPY requirements.txt .
RUN pip3 install --no-cache-dir -r requirements.txt

# Server app + scripts
COPY . .
RUN chmod +x /app/start.sh /app/connect-and-start.sh /app/cleanup-robots.sh /app/gen_ws_types.sh

# ROS setup in bashrc
RUN echo "source /opt/ros/humble/setup.bash" >> /root/.bashrc
