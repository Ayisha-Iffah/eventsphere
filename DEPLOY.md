# EventSphere — Deployment Guide

Free-tier, zero-cost stack:
- **Frontend** → Vercel
- **Backend + AI Service** → Render (Docker, free tier)
- **PostgreSQL** → Supabase (free, 500 MB)

---

## Step 1 — Database: Supabase

1. Go to [https://supabase.com](https://supabase.com) → **New project**
2. Choose a region close to your users
3. After creation, go to **Settings → Database**
4. Copy the **Connection string (URI)** — format:
   ```
   postgresql://postgres:[password]@db.[ref].supabase.co:5432/postgres
   ```
   > Change `postgres+psycopg2` driver prefix if needed:
   > `postgresql+psycopg2://postgres:[password]@db.[ref].supabase.co:5432/postgres`
5. Keep this URL — you'll need it in Step 2.

---

## Step 2 — Backend & AI Service: Render

1. Go to [https://render.com](https://render.com) → **New → Blueprint**
2. Connect your GitHub repo (`I578363/eventsphere`)
3. Render auto-detects `render.yaml` and creates two services:
   - `eventsphere-backend` (port 8000)
   - `eventsphere-ai-service` (port 8001)
4. For `eventsphere-backend`, set these **Environment Variables** manually in the dashboard:
   | Variable | Value |
   |---|---|
   | `DATABASE_URL` | Your Supabase connection string from Step 1 |
   | `CORS_ORIGINS` | `https://eventsphere.vercel.app` (update after Step 3) |
5. Click **Apply** — Render builds and deploys both Docker images.
6. Wait for both services to show **Live** (can take 5–10 min on free tier).
7. Copy the backend URL, e.g. `https://eventsphere-backend.onrender.com`

**Run DB migrations** (once backend is live):
```bash
# Option A: Render Shell (dashboard → backend service → Shell tab)
cd /app && python -c "from app.core.database import Base, engine; Base.metadata.create_all(bind=engine)"

# Option B: seed data (optional)
python seed.py
```

---

## Step 3 — Frontend: Vercel

1. Go to [https://vercel.com](https://vercel.com) → **Add New Project**
2. Import the GitHub repo `I578363/eventsphere`
3. Vercel detects `vercel.json` automatically. Confirm:
   - **Build Command**: `cd frontend && npm install && npm run build`
   - **Output Directory**: `frontend/dist`
   - **Framework**: Other (or Vite)
4. Add **Environment Variable**:
   | Variable | Value |
   |---|---|
   | `VITE_API_URL` | `https://eventsphere-backend.onrender.com/api` |
5. Click **Deploy**
6. After deploy, copy your Vercel URL (e.g. `https://eventsphere.vercel.app`)

---

## Step 4 — Wire Everything Together

1. **Update backend CORS** in Render dashboard:
   - Set `CORS_ORIGINS` = `https://eventsphere.vercel.app`
   - Render auto-restarts the service

2. **Verify** by opening your Vercel URL in a browser and trying to register/login.

---

## Environment Variables Reference

### Backend (set in Render dashboard)
| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | Yes | Supabase PostgreSQL connection string |
| `SECRET_KEY` | Auto-generated | JWT signing key (Render generates it) |
| `CORS_ORIGINS` | Yes | Your Vercel URL |
| `AI_SERVICE_URL` | Auto-linked | Render links this automatically via render.yaml |
| `ENVIRONMENT` | Yes | Set to `production` |

### Frontend (set in Vercel dashboard)
| Variable | Required | Description |
|---|---|---|
| `VITE_API_URL` | Yes | Backend URL + `/api` suffix |

---

## Troubleshooting

| Symptom | Fix |
|---|---|
| `CORS error` in browser | Add your Vercel URL to `CORS_ORIGINS` in Render |
| `502 Bad Gateway` on Render | Check Render logs; free tier sleeps after 15 min of inactivity — first request is slow |
| Login fails (401) | Check `SECRET_KEY` is set in Render; check `DATABASE_URL` is correct |
| Frontend shows blank page | Check `VITE_API_URL` is set in Vercel and doesn't end with `/` |
| DB tables missing | Run the migration command in Step 2 via Render Shell |

---

## Notes on the AI Service

The AI service uses **Ollama** for LLM features (recommendations, descriptions, team matching).
On Render free tier, Ollama is **not available** (no GPU, no persistent process).

- The AI service **gracefully degrades** — if Ollama is unreachable, endpoints return empty results instead of crashing.
- Semantic search falls back to a simple hash-based embedding.
- All core features (events, auth, registrations, teams) work without Ollama.
