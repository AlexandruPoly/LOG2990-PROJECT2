#!/bin/sh
set -eu

# Quiet mode by default to avoid noisy logs if D-Bus denies publishing
QUIET="${QUIET:-1}"
log() {
  if [ "${QUIET}" = "0" ]; then
    echo "$@"
  fi
}

# This container uses the host's avahi-daemon over D-Bus to publish:
# 1) A hostname alias: ${HOST_NAME}.local -> <host IPv4>
# 2) An _http._tcp service named ${SERVICE_NAME} on ${SERVICE_PORT}

# Ensure the D-Bus system bus socket from host is mounted at /var/run/dbus/system_bus_socket
if [ ! -S /var/run/dbus/system_bus_socket ]; then
  log "Error: /var/run/dbus/system_bus_socket not mounted from host."
  log "Mount it with: -v /var/run/dbus/system_bus_socket:/var/run/dbus/system_bus_socket"
  exit 0
fi

# Determine primary host IP (default route)
HOST_IP=$(ip -4 route get 1.1.1.1 2>/dev/null | awk '/src/ {print $7; exit}')
if [ -z "${HOST_IP:-}" ]; then
  # Fallback: pick first non-loopback IPv4
  HOST_IP=$(ip -4 addr show | awk '/inet / && $2 !~ /^127\./ {sub("/.*","",$2); print $2; exit}')
fi

if [ -z "${HOST_IP:-}" ]; then
  log "Error: Could not determine host IPv4 address."
  exit 0
fi

log "Publishing mDNS: ${HOST_NAME}.local -> ${HOST_IP}, service ${SERVICE_NAME} (${SERVICE_TYPE}) on ${SERVICE_PORT}"

# Publish hostname alias and HTTP service via host avahi-daemon
avahi-publish -a -R "${HOST_NAME}.local" "${HOST_IP}" >/dev/null 2>&1 &
PID_A=$!
avahi-publish -s -R "${SERVICE_NAME}" "${SERVICE_TYPE}" "${SERVICE_PORT}" >/dev/null 2>&1 &
PID_S=$!

# Give processes a moment to fail if D-Bus denies access
sleep 1
ALIVE_A=0
ALIVE_S=0
if kill -0 "$PID_A" 2>/dev/null; then ALIVE_A=1; fi
if kill -0 "$PID_S" 2>/dev/null; then ALIVE_S=1; fi

if [ "$ALIVE_A" -eq 0 ] || [ "$ALIVE_S" -eq 0 ]; then
  log "mDNS publish via D-Bus failed (likely Access denied). Skipping advertisement from container and staying idle."
  # Keep container alive without restarting to avoid log spam
  trap 'exit 0' TERM INT
  while true; do sleep 3600; done
fi

trap 'kill -TERM "$PID_A" "$PID_S" 2>/dev/null || true; exit 0' TERM INT

wait "$PID_A" "$PID_S"
