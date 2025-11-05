#!/usr/bin/env bash
set -euo pipefail

# Configure avahi-daemon host-name dynamically
if grep -qE '^#?host-name=' /etc/avahi/avahi-daemon.conf; then
  sed -i "s/^#\?host-name=.*/host-name=${HOST_NAME}/" /etc/avahi/avahi-daemon.conf
else
  echo "host-name=${HOST_NAME}" >> /etc/avahi/avahi-daemon.conf
fi

# Ensure D-Bus is running
mkdir -p /run/dbus
rm -f /run/dbus/pid
dbus-daemon --system --fork

# Ensure service advert matches env (optional: replace name/port if overridden)
if [[ -n "${SERVICE_NAME:-}" ]]; then
  sed -i "s#<name [^>]*>.*</name>#<name replace-wildcards=\"yes\">${SERVICE_NAME}</name>#" /etc/avahi/services/uvrobotics.service
fi
if [[ -n "${SERVICE_TYPE:-}" ]]; then
  sed -i "s#<type>.*</type>#<type>${SERVICE_TYPE}</type>#" /etc/avahi/services/uvrobotics.service
fi
if [[ -n "${SERVICE_PORT:-}" ]]; then
  sed -i "s#<port>.*</port>#<port>${SERVICE_PORT}</port>#" /etc/avahi/services/uvrobotics.service
fi

# Start avahi-daemon (ensure stale pid is cleared)
rm -f /run/avahi-daemon/pid
avahi-daemon -D

# Determine primary host IP and publish an explicit A record for HOST_NAME.local
HOST_IP=$(ip -4 route get 1.1.1.1 2>/dev/null | awk '/src/ {print $7; exit}')
if [[ -n "${HOST_IP}" ]]; then
  echo "Publishing A record: ${HOST_NAME}.local -> ${HOST_IP}"
  # -R to keep publishing until SIGTERM
  avahi-publish -a -R "${HOST_NAME}.local" "${HOST_IP}" &
else
  echo "Warning: Could not determine host IP to publish"
fi

# Keep container alive and forward signals
trap 'kill -TERM $(cat /run/avahi-daemon/pid) 2>/dev/null || true; pkill -TERM avahi-publish 2>/dev/null || true; exit 0' TERM INT
while true; do sleep 3600 & wait $!; done
