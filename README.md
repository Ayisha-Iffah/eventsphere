# EventSphere

> AI-powered event discovery and community platform, deployed on a self-hosted OpenStack cloud.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Python](https://img.shields.io/badge/Python-3.11-blue)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-green)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18-61DAFB)](https://react.dev)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED)](https://docker.com)

---

## What is EventSphere?

EventSphere is a full-stack web application that lets users **discover, register for, and discuss tech events** — hackathons, workshops, meetups, college events, and online sessions. It features:

- Semantic AI search powered by locally-running Ollama models (no external API keys required)
- Team formation for hackathons
- Organizer dashboard with registration analytics
- Community discussion board
- QR-based event check-in and certificates
- Complete OpenStack cloud deployment via Heat templates and Ansible

This project was built as an M.Tech Cloud Computing assignment demonstrating a full production deployment on a self-hosted OpenStack cloud running inside an ARM64 VM on Apple Silicon.

---

## Features

| Feature | Description |
|---|---|
| Event discovery | Browse and filter workshops, hackathons, meetups, college events |
| AI semantic search | Natural-language search using `nomic-embed-text` embeddings via Ollama |
| AI recommendations | Event recommendations based on user interests and skills (llama3.2) |
| Registration | Register, join waitlist, cancel — automatic capacity management |
| Team formation | Create and join teams for hackathons |
| Organizer dashboard | Registration trend chart, attendee list, waitlist management |
| Community | Post discussions, questions, showcases; comment and upvote |
| Certificates | Issue and verify attendance certificates via UUID codes |
| AI description generator | Generate event descriptions and agendas using LLM |
| OpenStack deployment | Full IaC deployment via Heat templates + Ansible playbooks |

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Your Browser                           │
└──────────────────────────┬──────────────────────────────────┘
                           │ HTTP
       ┌───────────────────▼──────────────────────┐
       │         Frontend  (React 18 + Vite)       │  :3000
       │         Tailwind CSS + TypeScript         │
       └───────────────────┬──────────────────────┘
                           │ REST API
       ┌───────────────────▼──────────────────────┐
       │         Backend   (FastAPI + Python)      │  :8000
       │         SQLAlchemy ORM + Pydantic         │
       └──────┬──────────────────────┬────────────┘
              │                      │
  ┌───────────▼──────┐   ┌──────────▼──────────────┐
  │  PostgreSQL 15   │   │   AI Service (FastAPI)   │  :8001
  │  (Event, User,   │   │   Ollama proxy           │
  │   Registration…) │   │   Vector embedding store │
  └──────────────────┘   └──────────────────────────┘
                                     │
                         ┌───────────▼──────────────┐
                         │  Ollama  (on host/VM)    │  :11434
                         │  llama3.2                │
                         │  nomic-embed-text        │
                         └──────────────────────────┘

── OpenStack Cloud Deployment ─────────────────────────────────
  Mac (Apple M4)
  └── OrbStack VM (Ubuntu 22.04 ARM64, 10 GB RAM)
       └── DevStack → OpenStack
            ├── Keystone  (Identity & Auth)
            ├── Nova      (Compute — 3 VMs)
            ├── Neutron   (Networking — private subnet + router)
            ├── Glance    (Ubuntu 22.04 image)
            ├── Cinder    (Block storage for DB + AI models)
            ├── Heat      (IaC — deploys all 3 VMs from stack.yaml)
            └── Horizon   (Web dashboard)
                 ├── esphere-app  (10.10.0.10) — React + FastAPI
                 ├── esphere-db   (10.10.0.20) — PostgreSQL
                 └── esphere-ai   (10.10.0.30) — Ollama
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite 5, TypeScript, Tailwind CSS, Zustand, React Router |
| Backend | FastAPI, SQLAlchemy 2.0, Pydantic v2, Python 3.11 |
| Database | PostgreSQL 15 |
| AI / ML | Ollama (llama3.2 + nomic-embed-text), cosine similarity search |
| Containers | Docker, Docker Compose |
| Cloud | OpenStack (DevStack — Keystone, Nova, Neutron, Glance, Cinder, Heat) |
| Hypervisor | OrbStack (Apple Silicon ARM64) |
| IaC | OpenStack Heat templates (YAML) |
| Config Mgmt | Ansible playbooks |

---

## Quick Start (Local Development)

### Prerequisites

- [Docker Desktop](https://docker.com/products/docker-desktop) or [OrbStack](https://orbstack.dev)
- [Ollama](https://ollama.com) installed and running locally

```bash
# Install and start Ollama
brew install ollama      # macOS
ollama serve             # start the server

# Pull the required models
ollama pull llama3.2
ollama pull nomic-embed-text
```

### Run with Docker Compose

```bash
git clone https://github.com/your-username/eventsphere.git
cd eventsphere

# Start all services (postgres + backend + ai-service + frontend)
docker compose up --build

# In a new terminal — seed sample data
docker compose exec backend python seed.py
```

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000 |
| API Docs (Swagger) | http://localhost:8000/docs |
| AI Service | http://localhost:8001 |
| AI Service Docs | http://localhost:8001/docs |

### Default seed accounts

All seed accounts use password: `Password@123`

| Username | Email | Role |
|---|---|---|
| `christa_ts` | christa@eventsphere.io | Organizer |
| `arjun_dev` | arjun@eventsphere.io | Attendee |
| `priya_singh` | priya@eventsphere.io | Organizer |
| `ravi_kumar` | ravi@eventsphere.io | Attendee |
| `neha_gupta` | neha@eventsphere.io | Organizer |

---

## Project Structure

```
eventsphere/
├── backend/                      FastAPI application
│   ├── app/
│   │   ├── core/
│   │   │   ├── config.py         App settings (pydantic-settings)
│   │   │   ├── database.py       SQLAlchemy engine + session
│   │   │   ├── security.py       bcrypt password hashing + JWT
│   │   │   └── deps.py           FastAPI dependencies (get_current_user)
│   │   ├── models/
│   │   │   ├── models.py         SQLAlchemy ORM models
│   │   │   └── schemas.py        Pydantic request/response schemas
│   │   ├── routers/
│   │   │   ├── auth.py           /api/auth — register, login, me
│   │   │   ├── events.py         /api/events — CRUD + search
│   │   │   ├── registrations.py  /api/events/{id}/register
│   │   │   ├── teams.py          /api/teams — hackathon teams
│   │   │   ├── certificates.py   /api/certificates — issue + verify
│   │   │   ├── community.py      /api/posts — discussions
│   │   │   └── ai.py             /api/ai — proxy to AI service
│   │   └── main.py               FastAPI app + CORS + startup indexing
│   ├── seed.py                   Database seed script
│   ├── requirements.txt
│   └── Dockerfile
│
├── frontend/                     React + TypeScript SPA
│   └── src/
│       ├── pages/
│       │   ├── HomePage.tsx
│       │   ├── EventsPage.tsx
│       │   ├── EventDetailPage.tsx
│       │   ├── CreateEventPage.tsx
│       │   ├── CommunityPage.tsx
│       │   ├── AISearchPage.tsx
│       │   ├── OrganizerDashboard.tsx
│       │   ├── ProfilePage.tsx
│       │   ├── LoginPage.tsx
│       │   └── RegisterPage.tsx
│       ├── components/layout/    Sidebar, Navbar
│       ├── store/                Zustand auth store
│       ├── hooks/                useApi (axios instance)
│       └── types/                TypeScript interfaces
│
├── ai-service/                   Ollama proxy + vector search
│   ├── app/
│   │   ├── main.py               Endpoints: index, search, recommend, generate
│   │   └── embeddings.py         In-memory cosine similarity store
│   └── Dockerfile
│
├── infrastructure/
│   ├── heat-templates/
│   │   └── stack.yaml            OpenStack Heat IaC — 3 VMs + network
│   ├── ansible/
│   │   ├── inventory             Hosts file (app, db, ai)
│   │   ├── playbooks/site.yml    Master playbook
│   │   └── roles/                app / db / ai roles
│   └── devstack/
│       ├── local.conf            DevStack configuration
│       └── setup.sh              One-command DevStack installer
│
├── docs/
│   ├── SETUP.md                  Full OpenStack deployment guide
│   └── API.md                    REST API reference
│
├── docker-compose.yml            Local development
├── docker-compose.prod.yml       Production (OpenStack VM)
├── Makefile                      Developer shortcuts
├── CONTRIBUTING.md
├── LICENSE
└── README.md
```

---

## API Reference

See [docs/API.md](docs/API.md) for the full endpoint reference.

Key endpoint groups:

| Prefix | Description |
|---|---|
| `POST /api/auth/register` | Create account |
| `POST /api/auth/login` | Get JWT token |
| `GET /api/events/` | List / filter events |
| `POST /api/events/` | Create event (auth) |
| `POST /api/events/{id}/register` | Register for event |
| `GET /api/events/{id}/attendees` | List registrations (organizer) |
| `POST /api/teams/` | Create hackathon team |
| `POST /api/ai/search` | Semantic event search |
| `POST /api/ai/recommend` | Personalized recommendations |
| `POST /api/ai/generate-description` | LLM-generated event description |
| `POST /api/certificates/issue/{event_id}` | Issue certificates |
| `GET /api/certificates/verify/{code}` | Verify certificate |

---

## OpenStack Deployment

See [docs/SETUP.md](docs/SETUP.md) for the full step-by-step guide. Summary:

```bash
# 1. Create Ubuntu 22.04 ARM64 VM (OrbStack)
orb create ubuntu:22.04 esphere-lab --memory 10240 --disk 100

# 2. Install OpenStack (DevStack) inside the VM
orb push esphere-lab infrastructure/devstack/local.conf /tmp/local.conf
orb push esphere-lab infrastructure/devstack/setup.sh  /tmp/setup.sh
orb shell esphere-lab -- bash /tmp/setup.sh

# 3. Deploy 3-VM stack via Heat
openstack stack create -t infrastructure/heat-templates/stack.yaml esphere-stack

# 4. Configure VMs via Ansible
ansible-playbook -i infrastructure/ansible/inventory \
  infrastructure/ansible/playbooks/site.yml

# 5. Access the app
# Frontend: http://<app_floating_ip>:3000
# API:      http://<app_floating_ip>:8000
# Horizon:  http://<devstack_vm_ip>/dashboard
```

---

## Contributing

Contributions are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

---

## License

[MIT](LICENSE) © 2026 EventSphere Contributors
