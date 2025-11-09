#!/usr/bin/env bash
set -euo pipefail

# mdns-publisher.sh
# Publishes one or more mDNS A records that follow the .local convention.
# - Default name: uvrobotics.local
# - Additional names: set NAMES env var (space-separated). Example:
#   NAMES="uvrobotics.local uvrobotics-102.local"
# It continuously watches the primary IPv4 and restarts advertising when it changes.

NAMES=${NAMES:-"uvrobotics.local"}

get_ip() {
  # Try default route; fallback to first non-loopback IPv4
  local ip
  ip=$(ip -4 route get 1.1.1.1 2>/dev/null | awk '/src/ {print $7; exit}')
  if [[ -z "$ip" ]]; then
    ip=$(ip -4 addr show | awk '/inet / && $2 !~ /^127\./ {sub("/.*","",$2); print $2; exit}')
  fi
  echo "$ip"
}

log() { echo "[mdns-publisher] $*"; }

while true; do
  IP=$(get_ip)
  if [[ -z "$IP" ]]; then
    log "No IPv4 yet; retry in 3s"
    sleep 3
    continue
  fi

  log "Publishing -> $IP for: $NAMES"
  PIDS=()
  for name in $NAMES; do
    /usr/bin/avahi-publish -a -R "$name" "$IP" &
    PIDS+=("$!")
  done

  # Monitor IP changes and restart publishers when it changes
  while sleep 10; do
    NEW_IP=$(get_ip)
    if [[ -n "$NEW_IP" && "$NEW_IP" != "$IP" ]]; then
      log "IP changed $IP -> $NEW_IP; restarting publishers"
      for pid in "${PIDS[@]}"; do kill -TERM "$pid" 2>/dev/null || true; done
      wait || true
      break
    fi
  done
done
