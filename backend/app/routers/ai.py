from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
import httpx
from ..core.database import get_db
from ..core.config import settings
from ..models.models import Event
from ..models.schemas import (
    SearchQuery, SearchResult,
    RecommendRequest, GenerateDescriptionRequest,
    SummarizeFeedbackRequest, TeamMatchRequest,
)
from typing import List

router = APIRouter(prefix="/api/ai", tags=["ai"])


@router.post("/search", response_model=List[SearchResult])
async def semantic_search(payload: SearchQuery, db: Session = Depends(get_db)):
    async with httpx.AsyncClient(timeout=30) as client:
        try:
            resp = await client.post(
                f"{settings.AI_SERVICE_URL}/search",
                json={"query": payload.query, "limit": payload.limit},
            )
            results = resp.json().get("results", [])
            enriched = []
            for r in results:
                event = db.query(Event).filter(Event.id == r["event_id"]).first()
                if event:
                    enriched.append(SearchResult(
                        event_id=event.id,
                        title=event.title,
                        description=event.description,
                        event_type=event.event_type,
                        score=r["score"],
                        date_start=event.date_start,
                        location=event.location,
                    ))
            return enriched
        except Exception:
            return []


@router.post("/recommend")
async def recommend_events(payload: RecommendRequest):
    async with httpx.AsyncClient(timeout=30) as client:
        try:
            resp = await client.post(
                f"{settings.AI_SERVICE_URL}/recommend",
                json=payload.model_dump(),
            )
            return resp.json()
        except Exception:
            return {"recommendations": [], "message": "AI service unavailable"}


@router.post("/generate-description")
async def generate_description(payload: GenerateDescriptionRequest):
    async with httpx.AsyncClient(timeout=60) as client:
        try:
            resp = await client.post(
                f"{settings.AI_SERVICE_URL}/generate-description",
                json=payload.model_dump(),
            )
            return resp.json()
        except Exception:
            return {"description": "", "message": "AI service unavailable"}


@router.post("/summarize-feedback")
async def summarize_feedback(payload: SummarizeFeedbackRequest):
    async with httpx.AsyncClient(timeout=60) as client:
        try:
            resp = await client.post(
                f"{settings.AI_SERVICE_URL}/summarize-feedback",
                json=payload.model_dump(),
            )
            return resp.json()
        except Exception:
            return {"summary": "", "message": "AI service unavailable"}


@router.post("/team-match")
async def team_match(payload: TeamMatchRequest):
    async with httpx.AsyncClient(timeout=30) as client:
        try:
            resp = await client.post(
                f"{settings.AI_SERVICE_URL}/team-match",
                json=payload.model_dump(),
            )
            return resp.json()
        except Exception:
            return {"suggestions": [], "message": "AI service unavailable"}


@router.get("/health")
async def ai_health():
    async with httpx.AsyncClient(timeout=5) as client:
        try:
            resp = await client.get(f"{settings.AI_SERVICE_URL}/health")
            return resp.json()
        except Exception:
            return {"status": "unavailable"}
