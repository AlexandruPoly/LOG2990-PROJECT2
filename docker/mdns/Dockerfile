FROM debian:bookworm-slim

ENV DEBIAN_FRONTEND=noninteractive \
    HOST_NAME=uvrobotics \
    SERVICE_NAME=UVRobotics \
    SERVICE_TYPE=_http._tcp \
    SERVICE_PORT=80

RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        avahi-utils \
        iproute2 \
        tini \
    && rm -rf /var/lib/apt/lists/*

# Entrypoint script to publish mDNS via host avahi-daemon over D-Bus
COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

ENTRYPOINT ["/usr/bin/tini", "--"]
CMD ["/entrypoint.sh"]
