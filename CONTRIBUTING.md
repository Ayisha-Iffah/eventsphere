# Contributing to EventSphere

Thank you for your interest in contributing! This project was built as an M.Tech Cloud Computing assignment and welcomes improvements, bug reports, and documentation updates.

---

## Getting Started

1. **Fork** this repository
2. **Clone** your fork locally
   ```bash
   git clone https://github.com/YOUR_USERNAME/eventsphere.git
   cd eventsphere
   ```
3. **Set up** the local dev environment (see [README.md](README.md))
   ```bash
   docker compose up --build
   docker compose exec backend python seed.py
   ```

---

## Development Workflow

### Branch naming
```
feat/your-feature-name
fix/issue-description
docs/what-you-documented
refactor/what-you-changed
```

### Commit messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat(events): add event capacity waitlist logic
fix(auth): remove passlib dependency causing bcrypt incompatibility
docs(api): document /api/ai/recommend endpoint
refactor(frontend): extract EventCard into reusable component
```

### Pull Request process

1. Open a PR against `main`
2. Describe **what** changed and **why** in the PR body
3. Link any related issue: `Closes #42`
4. Ensure the app starts cleanly with `docker compose up --build`
5. Add or update relevant documentation

---

## Code Style

### Backend (Python)
- **Formatter**: `black` — run `make fmt` before committing
- **Linter**: `flake8` — run `make lint`
- Type hints on all function signatures
- Pydantic schemas for all request/response bodies

### Frontend (TypeScript / React)
- Strict TypeScript (`"strict": true` in tsconfig)
- Tailwind CSS only — no inline styles, no CSS modules
- Functional components with hooks
- No `any` types

### General
- No secrets in code — use environment variables
- No `console.log` / `print` debug statements in PRs
- Keep functions small and focused

---

## Running Tests

```bash
# Backend unit tests (when available)
docker compose exec backend pytest

# Type-check frontend
docker compose exec frontend npx tsc --noEmit
```

---

## Areas That Welcome Contributions

| Area | Ideas |
|---|---|
| AI features | Better prompt engineering, streaming LLM responses |
| Backend | Email notifications, calendar export (iCal), event image upload |
| Frontend | Dark mode, mobile responsive layout, PWA support |
| DevOps | GitHub Actions CI/CD, Kubernetes Helm chart |
| Documentation | More OpenStack deployment scenarios, video walkthrough |
| Tests | Pytest fixtures for backend, Playwright E2E for frontend |

---

## Reporting Issues

Open a GitHub issue with:
1. A short, descriptive title
2. Steps to reproduce (if a bug)
3. Expected vs. actual behavior
4. Environment: OS, Docker version, browser

---

## License

By contributing you agree that your contributions will be licensed under the project's [MIT License](LICENSE).
