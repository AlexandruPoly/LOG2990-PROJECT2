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

# Dépôt ROS 2 Humble
RUN apt-get update && apt-get install -y --no-install-recommends software-properties-common && \
    curl -sSL https://raw.githubusercontent.com/ros/rosdistro/master/ros.key \
       -o /usr/share/keyrings/ros-archive-keyring.gpg && \
    echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/ros-archive-keyring.gpg] \
    http://packages.ros.org/ros2/ubuntu $(. /etc/os-release && echo $UBUNTU_CODENAME) main" \
       > /etc/apt/sources.list.d/ros2.list && \
    apt-get update && apt-get install -y --no-install-recommends \
      ros-humble-ros-base \
    && rm -rf /var/lib/apt/lists/*

# Dépendances Python du serveur
WORKDIR /app
COPY requirements.txt .
RUN pip3 install --no-cache-dir -r requirements.txt

# Code serveur + script de démarrage
COPY . .
RUN chmod +x /app/start.sh /app/connect-and-start.sh /app/gen_ws_types.sh

# Option: rendre la CLI ROS dispo en shell interactif
RUN echo "source /opt/ros/humble/setup.bash" >> /root/.bashrc

# ENTRYPOINT ["/app/start.sh"]
