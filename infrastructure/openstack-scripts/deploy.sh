#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────────
# OpenStack resource setup for EventSphere
# Run from the DevStack VM after: source /opt/stack/devstack/openrc admin admin
# ─────────────────────────────────────────────────────────────────────────────
set -euo pipefail

echo "==> Sourcing DevStack credentials"
source /opt/stack/devstack/openrc admin admin

# ── Flavors ───────────────────────────────────────────────────────────────────
echo "==> Creating custom flavors"
openstack flavor create --ram 2048 --disk 20 --vcpus 1 m1.small   --id 1 2>/dev/null || true
openstack flavor create --ram 4096 --disk 40 --vcpus 2 m1.medium  --id 2 2>/dev/null || true
openstack flavor create --ram 8192 --disk 80 --vcpus 4 m1.xlarge  --id 3 2>/dev/null || true

# ── SSH Key ───────────────────────────────────────────────────────────────────
echo "==> Creating SSH key pair"
if [ ! -f ~/.ssh/esphere-key ]; then
    ssh-keygen -t ed25519 -f ~/.ssh/esphere-key -N "" -C "esphere-openstack"
fi
openstack keypair create --public-key ~/.ssh/esphere-key.pub esphere-key 2>/dev/null || true

# ── Upload Ubuntu ARM64 Image ─────────────────────────────────────────────────
echo "==> Uploading Ubuntu 22.04 ARM64 image to Glance"
IMAGE_URL="https://cloud-images.ubuntu.com/minimal/releases/jammy/release/ubuntu-22.04-minimal-cloudimg-arm64.img"
IMAGE_FILE="/tmp/ubuntu-22.04-arm64.img"

if ! openstack image list | grep -q "ubuntu-22.04-arm64"; then
    echo "    Downloading image (this may take a few minutes)..."
    curl -L -o "$IMAGE_FILE" "$IMAGE_URL"
    openstack image create "ubuntu-22.04-arm64" \
        --file "$IMAGE_FILE" \
        --disk-format qcow2 \
        --container-format bare \
        --property hw_architecture=aarch64 \
        --property hw_machine_type=virt \
        --public
    echo "    Image uploaded."
else
    echo "    Image already exists, skipping."
fi

# ── Deploy Heat Stack ─────────────────────────────────────────────────────────
echo "==> Deploying Heat stack"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
openstack stack create esphere-stack \
    --template "$SCRIPT_DIR/../heat-templates/stack.yaml" \
    --parameter key_name=esphere-key \
    --wait

echo ""
echo "==> Stack outputs:"
openstack stack output show esphere-stack --all

echo ""
echo "✓ OpenStack resources created!"
echo "  Run 'openstack server list' to see VMs."
echo "  Run 'openstack stack show esphere-stack' for details."
