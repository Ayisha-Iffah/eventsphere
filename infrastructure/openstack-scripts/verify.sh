#!/usr/bin/env bash
# Verify OpenStack services and network connectivity
set -euo pipefail

source /opt/stack/devstack/openrc admin admin

echo "==> Checking OpenStack service endpoints"
openstack endpoint list --service identity
openstack endpoint list --service compute
openstack endpoint list --service network

echo ""
echo "==> Checking running VMs"
openstack server list

echo ""
echo "==> Checking Neutron networks"
openstack network list
openstack subnet list

echo ""
echo "==> Checking Cinder volumes"
openstack volume list

echo ""
echo "==> Checking Glance images"
openstack image list

echo ""
echo "==> Testing Keystone token"
openstack token issue

echo ""
echo "==> Checking Nova hypervisor stats"
openstack hypervisor stats show

echo "✓ All OpenStack services verified."
