import os
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import httpx
import json
from .embeddings import EmbeddingStore

app = FastAPI(title="EventSphere AI Service", version="2.0.0")
store = EmbeddingStore()

OLLAMA_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
MODEL = os.getenv("OLLAMA_MODEL", "llama3.2")


# ── Request models ────────────────────────────────────────────────────────────

class IndexRequest(BaseModel):
    event_id: int
    title: str
    description: str
    event_type: str
    tags: List[str] = []


class SearchRequest(BaseModel):
    query: str
    limit: int = 10


class RecommendRequest(BaseModel):
    interests: List[str]
    skills: List[str] = []
    limit: int = 5


class GenerateDescriptionRequest(BaseModel):
    title: str
    event_type: str
    tags: List[str] = []
    location: Optional[str] = None


class SummarizeFeedbackRequest(BaseModel):
    event_id: int
    feedback_texts: List[str] = []


class TeamMatchRequest(BaseModel):
    event_id: int
    existing_skills: List[str]
    event_type: str = "hackathon"


# ── Endpoints ─────────────────────────────────────────────────────────────────

@app.get("/health")
def health():
    return {"status": "healthy", "model": MODEL}


@app.post("/index")
async def index_event(req: IndexRequest):
    text = f"{req.title}. {req.description}. Type: {req.event_type}. Tags: {', '.join(req.tags)}"
    embedding = await _embed(text)
    store.add(req.event_id, embedding)
    return {"indexed": True, "event_id": req.event_id}


@app.post("/search")
async def search(req: SearchRequest):
    query_embedding = await _embed(req.query)
    results = store.search(query_embedding, req.limit)
    # EmbeddingStore returns {"project_id": ..., "score": ...}; remap key to event_id
    return {
        "results": [{"event_id": r["project_id"], "score": r["score"]} for r in results],
        "query": req.query,
    }


@app.post("/recommend")
async def recommend(req: RecommendRequest):
    interests_text = ", ".join(req.interests)
    skills_text = ", ".join(req.skills) if req.skills else "general"
    prompt = (
        f"A user is interested in: {interests_text}. Their skills include: {skills_text}.\n"
        f"Suggest {req.limit} tech events (workshops, hackathons, meetups) they would enjoy attending. "
        f"Be specific. Return a JSON list of objects with 'title' and 'reason' fields."
    )
    async with httpx.AsyncClient(timeout=60) as client:
        try:
            resp = await client.post(
                f"{OLLAMA_URL}/api/generate",
                json={"model": MODEL, "prompt": prompt, "stream": False},
            )
            text = resp.json().get("response", "")
            start = text.find("[")
            end = text.rfind("]") + 1
            if start >= 0 and end > start:
                recommendations = json.loads(text[start:end])
            else:
                recommendations = [{"title": "AI/ML Workshop", "reason": "Matches your tech interests"}]
            return {"recommendations": recommendations}
        except Exception:
            return {"recommendations": [], "message": "Model unavailable"}


@app.post("/generate-description")
async def generate_description(req: GenerateDescriptionRequest):
    tags_text = ", ".join(req.tags) if req.tags else "general"
    location_text = f" in {req.location}" if req.location else ""
    prompt = (
        f"Write an engaging event description and agenda for the following tech event:\n\n"
        f"Title: {req.title}\n"
        f"Type: {req.event_type}{location_text}\n"
        f"Topics/Tags: {tags_text}\n\n"
        f"Include: 1) A 2-sentence overview. 2) A bullet-point agenda. 3) Who should attend."
        f"Keep it under 300 words."
    )
    async with httpx.AsyncClient(timeout=90) as client:
        try:
            resp = await client.post(
                f"{OLLAMA_URL}/api/generate",
                json={"model": MODEL, "prompt": prompt, "stream": False},
            )
            text = resp.json().get("response", "").strip()
            return {"description": text}
        except Exception as e:
            raise HTTPException(503, f"Ollama unavailable: {e}")


@app.post("/summarize-feedback")
async def summarize_feedback(req: SummarizeFeedbackRequest):
    if not req.feedback_texts:
        return {"summary": "No feedback available yet."}
    combined = "\n- ".join(req.feedback_texts[:50])
    prompt = (
        f"Summarize the following event feedback in 3-4 sentences, highlighting key positives and areas for improvement:\n\n"
        f"- {combined}\n\nSummary:"
    )
    async with httpx.AsyncClient(timeout=60) as client:
        try:
            resp = await client.post(
                f"{OLLAMA_URL}/api/generate",
                json={"model": MODEL, "prompt": prompt, "stream": False},
            )
            text = resp.json().get("response", "").strip()
            return {"summary": text}
        except Exception as e:
            raise HTTPException(503, f"Ollama unavailable: {e}")


@app.post("/team-match")
async def team_match(req: TeamMatchRequest):
    existing = ", ".join(req.existing_skills) if req.existing_skills else "none listed"
    prompt = (
        f"For a {req.event_type}, the current team has these skills: {existing}.\n"
        f"What 3-4 complementary skills should the team look for in new members? "
        f"Return a JSON list of objects with 'skill' and 'reason' fields."
    )
    async with httpx.AsyncClient(timeout=30) as client:
        try:
            resp = await client.post(
                f"{OLLAMA_URL}/api/generate",
                json={"model": MODEL, "prompt": prompt, "stream": False},
            )
            text = resp.json().get("response", "")
            start = text.find("[")
            end = text.rfind("]") + 1
            if start >= 0 and end > start:
                suggestions = json.loads(text[start:end])
            else:
                suggestions = [{"skill": "DevOps", "reason": "For deployment and CI/CD"}]
            return {"suggestions": suggestions}
        except Exception:
            return {"suggestions": [], "message": "Model unavailable"}


# ── Helpers ───────────────────────────────────────────────────────────────────

async def _embed(text: str) -> List[float]:
    async with httpx.AsyncClient(timeout=30) as client:
        try:
            resp = await client.post(
                f"{OLLAMA_URL}/api/embeddings",
                json={"model": "nomic-embed-text", "prompt": text},
            )
            return resp.json().get("embedding", [])
        except Exception:
            return _simple_embed(text)


def _simple_embed(text: str) -> List[float]:
    words = text.lower().split()
    vec = [0.0] * 384
    for i, w in enumerate(words[:384]):
        vec[i % 384] += hash(w) % 100 / 100.0
    norm = sum(x * x for x in vec) ** 0.5 or 1.0
    return [x / norm for x in vec]
