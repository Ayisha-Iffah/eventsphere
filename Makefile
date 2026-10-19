.PHONY: dev build down seed logs shell-backend shell-frontend lint fmt test clean help

# ── Local development ─────────────────────────────────────────

dev:  ## Start all services with hot-reload (Vite + uvicorn --reload)
	docker compose up

build:  ## Rebuild all images before starting
	docker compose up --build

down:  ## Stop and remove containers (keeps volumes)
	docker compose down

down-v:  ## Stop containers AND delete data volumes (wipes the database)
	docker compose down -v

restart:  ## Rebuild and restart a single service: make restart svc=backend
	docker compose up --build -d $(svc)

# ── Database ──────────────────────────────────────────────────

seed:  ## Load sample data into the database
	docker compose exec backend python seed.py

migrate:  ## (Re-)create all tables via SQLAlchemy create_all
	docker compose exec backend python -c "from app.core.database import engine; from app.models.models import Base; Base.metadata.create_all(engine); print('Tables created')"

psql:  ## Open a psql shell inside the Postgres container
	docker compose exec postgres psql -U esphere -d eventsphere

# ── Code quality ──────────────────────────────────────────────

lint:  ## Run flake8 on the backend
	docker compose exec backend flake8 app/

fmt:  ## Format backend Python with black
	docker compose exec backend black app/ seed.py

test:  ## Run backend test suite
	docker compose exec backend pytest -v

tsc:  ## TypeScript type-check the frontend (no emit)
	docker compose exec frontend npx tsc --noEmit

# ── Shell access ──────────────────────────────────────────────

shell-backend:  ## Open a bash shell in the backend container
	docker compose exec backend bash

shell-frontend:  ## Open a bash shell in the frontend container
	docker compose exec frontend sh

# ── Logs ──────────────────────────────────────────────────────

logs:  ## Tail all service logs
	docker compose logs -f

logs-backend:  ## Tail backend logs only
	docker compose logs -f backend

logs-ai:  ## Tail AI service logs only
	docker compose logs -f ai-service

# ── Production (OpenStack VM) ─────────────────────────────────

prod-build:  ## Build production Docker images
	docker compose -f docker-compose.prod.yml build

prod-up:  ## Start production stack (detached)
	docker compose -f docker-compose.prod.yml up -d

prod-down:  ## Stop production stack
	docker compose -f docker-compose.prod.yml down

# ── OpenStack infrastructure ──────────────────────────────────

stack-create:  ## Deploy 3-VM stack via Heat
	openstack stack create \
		-t infrastructure/heat-templates/stack.yaml \
		--parameter key_name=esphere-key \
		esphere-stack

stack-delete:  ## Delete the Heat stack (deletes all VMs)
	openstack stack delete esphere-stack

ansible-deploy:  ## Configure VMs via Ansible playbook
	ansible-playbook \
		-i infrastructure/ansible/inventory \
		infrastructure/ansible/playbooks/site.yml

# ── Utility ───────────────────────────────────────────────────

clean:  ## Remove Python cache files from backend
	find backend -type d -name __pycache__ -exec rm -rf {} + 2>/dev/null; echo "Cleaned"

help:  ## Show this help
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | \
		awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'
