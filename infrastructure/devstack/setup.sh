#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────────
# DevStack setup script for EventSphere
# Run this INSIDE the Ubuntu 22.04 VM (OrbStack or UTM)
# ─────────────────────────────────────────────────────────────────────────────
set -euo pipefail

echo "==> [1/6] Updating system packages"
sudo apt-get update -q
sudo apt-get upgrade -y -q

echo "==> [2/6] Installing prerequisites"
sudo apt-get install -y -q git python3-pip python3-dev \
    libffi-dev libssl-dev libxml2-dev libxslt1-dev \
    libjpeg-dev zlib1g-dev net-tools

echo "==> [3/6] Creating stack user (DevStack requires a non-root user)"
if ! id stack &>/dev/null; then
    sudo useradd -s /bin/bash -d /opt/stack -m stack
    echo "stack ALL=(ALL) NOPASSWD: ALL" | sudo tee /etc/sudoers.d/stack
fi

echo "==> [4/6] Cloning DevStack"
sudo -u stack bash -c '
    if [ ! -d /opt/stack/devstack ]; then
        git clone https://opendev.org/openstack/devstack /opt/stack/devstack --depth 1 -b stable/2024.1
    fi
'

echo "==> [5/6] Copying local.conf"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
sudo cp "$SCRIPT_DIR/local.conf" /opt/stack/devstack/local.conf

# Update HOST_IP to actual VM IP
VM_IP=$(hostname -I | awk '{print $1}')
sudo sed -i "s/HOST_IP=.*/HOST_IP=$VM_IP/" /opt/stack/devstack/local.conf
echo "    HOST_IP set to: $VM_IP"

echo "==> [6/6] Running stack.sh (this takes 20-40 minutes)"
echo "    Logs: /opt/stack/logs/stack.sh.log"
echo "    Dashboard will be at: http://$VM_IP/dashboard"
sudo -u stack bash -c 'cd /opt/stack/devstack && ./stack.sh'

echo ""
echo "✓ DevStack installation complete!"
echo "  Dashboard:  http://$VM_IP/dashboard"
echo "  API:        http://$VM_IP:5000  (Keystone)"
echo "  Admin user: admin / openstack123"
echo ""
echo "  Source credentials: source /opt/stack/devstack/openrc admin admin"
