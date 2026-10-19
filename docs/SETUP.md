# EventSphere — Complete Setup Guide
# M.Tech Project: OpenStack Cloud with AI-Powered Event Platform

## Architecture Overview

```
Your Mac (Apple M4)
  ├── VS Code / Terminal / Browser
  └── OrbStack ─► Ubuntu 22.04 VM (10 GB RAM, 100 GB disk)
                    └── DevStack ─► OpenStack Services
                                      ├── Keystone  (Identity)
                                      ├── Nova      (Compute)
                                      ├── Neutron   (Network)
                                      ├── Glance    (Images)
                                      ├── Cinder    (Block Storage)
                                      └── Heat      (Orchestration)
                                          └── Deploys ─► App VM (React + FastAPI)
                                                      ─► DB VM  (PostgreSQL)
                                                      ─► AI VM  (Ollama + llama3.2)
```

---

## Phase 1 — Install OrbStack (Mac Hypervisor for Apple Silicon)

OrbStack is free, open-source-friendly, and the fastest ARM64 hypervisor for Apple Silicon.

```bash
# Install via Homebrew
brew install orbstack

# Or download from https://orbstack.dev (click Download)
```

After install, open the OrbStack app from /Applications.

---

## Phase 2 — Create the Ubuntu 22.04 ARM64 VM

```bash
# Create VM with 10 GB RAM and 100 GB disk
orb create ubuntu:22.04 esphere-lab --memory 10240 --disk 100

# Start the VM
orb start esphere-lab

# Open a shell in the VM
orb shell esphere-lab
```

Inside the VM, verify architecture:
```bash
uname -m          # must print: aarch64
free -h           # should show ~10 GB RAM
df -h /           # should show ~100 GB
```

---

## Phase 3 — Install OpenStack (DevStack)

From your Mac, copy the DevStack config and run setup:

```bash
# Copy the devstack config into the VM
orb push esphere-lab infrastructure/devstack/local.conf /tmp/local.conf
orb push esphere-lab infrastructure/devstack/setup.sh /tmp/setup.sh

# Run the setup (takes 20-40 minutes)
orb shell esphere-lab -- bash /tmp/setup.sh
```

When complete, you will see:
  Dashboard:  http://<VM_IP>/dashboard
  Keystone:   http://<VM_IP>:5000
  Login:      admin / openstack123

---

## Phase 4 — Deploy the OpenStack Infrastructure

Inside the DevStack VM:

```bash
# Source credentials
source /opt/stack/devstack/openrc admin admin

# Copy and run the deploy script
bash /opt/esphere/infrastructure/openstack-scripts/deploy.sh

# Verify
bash /opt/esphere/infrastructure/openstack-scripts/verify.sh
```

This creates:
- Custom flavors (m1.small, m1.medium, m1.xlarge)
- SSH key pair (esphere-key)
- Ubuntu 22.04 ARM64 Glance image
- Heat stack: esphere-net, 3 VMs, security groups, Cinder volumes

---

## Phase 5 — Deploy the Application with Ansible

From your Mac:

```bash
# Install Ansible
pip3 install ansible

# Get the app VM's floating IP from Heat output
APP_IP=$(orb shell esphere-lab -- openstack stack output show esphere-stack app_server_ip -f value -c output_value)

# Run the full deployment
ansible-playbook \
  -i infrastructure/ansible/inventory/hosts.yml \
  infrastructure/ansible/playbooks/site.yml \
  -e "app_floating_ip=$APP_IP"
```

---

## Phase 6 — Local Development (Mac only)

For fast iteration without OpenStack:

```bash
cd /path/to/eventsphere

# Start Ollama on your Mac for AI features (optional)
brew install ollama
ollama serve &
ollama pull llama3.2
ollama pull nomic-embed-text

# Start all services with Docker Compose
docker compose up --build

# Access:
#   Frontend:    http://localhost:3000
#   Backend API: http://localhost:8000/docs
#   AI Service:  http://localhost:8001/docs
```

---

## Phase 7 — Seed Sample Data

```bash
# With Docker Compose running:
docker compose exec backend python seed.py

# Or manually register a user:
curl -s -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"demo","email":"demo@eventsphere.io","password":"Password@123","bio":"Demo user"}'

# Get token (note: login uses form data, not JSON)
TOKEN=$(curl -s -X POST http://localhost:8000/api/auth/login \
  -F "username=demo@eventsphere.io" \
  -F "password=Password@123" | python3 -c "import sys,json; print(json.load(sys.stdin)['access_token'])")

# Create a sample event
curl -s -X POST http://localhost:8000/api/events/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Cloud Computing Workshop",
    "description": "Hands-on workshop covering OpenStack, Docker, and Kubernetes.",
    "event_type": "workshop",
    "date_start": "2026-11-15T10:00:00",
    "date_end": "2026-11-15T17:00:00",
    "location": "Bangalore",
    "max_capacity": 50,
    "status": "published"
  }'
```

---

## OpenStack Services Reference

| Service   | Purpose                        | Port  |
|-----------|--------------------------------|-------|
| Keystone  | Identity and authentication    | 5000  |
| Nova      | Compute (VM lifecycle)         | 8774  |
| Neutron   | Networking (SDN)               | 9696  |
| Glance    | VM image registry              | 9292  |
| Cinder    | Block storage volumes          | 8776  |
| Heat      | Orchestration (IaC templates)  | 8004  |
| Horizon   | Web dashboard                  | 80    |

---

## Project Notes for M.Tech Report

- DevStack is a development-only deployment. Production OpenStack uses Kolla-Ansible or OpenStack-Ansible.
- All services are self-hosted — no paid APIs or cloud services.
- The AI features use Ollama with llama3.2 (Meta's open-weight model, available under the Llama Community License — free for research and non-commercial use).
- The embedding model (nomic-embed-text) uses Apache 2.0 license — fully open-source.
- The full architecture demonstrates IaaS (OpenStack), PaaS (VMs with Docker), and AI-as-a-Service (Ollama).
