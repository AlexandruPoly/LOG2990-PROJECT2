FROM debian:bookworm-slim

ENV DEBIAN_FRONTEND=noninteractive \
    HOST_NAME=uvrobotics \
    SERVICE_NAME=UVRobotics \
    SERVICE_TYPE=_http._tcp \
    SERVICE_PORT=80

RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        avahi-daemon \
        avahi-utils \
        dbus \
        iproute2 \
        tini \
    && rm -rf /var/lib/apt/lists/* \
    && mkdir -p /etc/avahi/services /run/dbus

# Copy static service template
COPY uvrobotics.service /etc/avahi/services/uvrobotics.service

# Entrypoint script to start dbus and avahi-daemon
COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

ENTRYPOINT ["/usr/bin/tini", "--"]
CMD ["/entrypoint.sh"]
