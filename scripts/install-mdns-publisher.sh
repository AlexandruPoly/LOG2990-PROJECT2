#!/usr/bin/env bash
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "$0")"/.. && pwd)"
SRC_SCRIPT="$REPO_ROOT/scripts/mdns-publisher.sh"
SRC_UNIT="$REPO_ROOT/scripts/uvrobotics-mdns.service"

DEST_SCRIPT="/usr/local/bin/mdns-publisher.sh"
DEST_UNIT="/etc/systemd/system/uvrobotics-mdns.service"

if [[ $EUID -ne 0 ]]; then
  echo "Please run as root: sudo $0" >&2
  exit 1
fi

install -m 0755 "$SRC_SCRIPT" "$DEST_SCRIPT"
install -m 0644 "$SRC_UNIT" "$DEST_UNIT"

systemctl daemon-reload
systemctl enable uvrobotics-mdns.service
systemctl restart uvrobotics-mdns.service

echo "Installed: $DEST_SCRIPT and $DEST_UNIT"
systemctl --no-pager --full status uvrobotics-mdns.service || true
