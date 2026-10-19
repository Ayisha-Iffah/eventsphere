from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from typing import List, Optional

from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.models import Team, TeamMember, Event, User
from app.models.schemas import TeamCreate, TeamResponse

router = APIRouter(prefix="/api/teams", tags=["teams"])


@router.post("/", response_model=TeamResponse, status_code=status.HTTP_201_CREATED)
def create_team(
    data: TeamCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    event = db.query(Event).filter(Event.id == data.event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    if not event.is_team_event:
        raise HTTPException(status_code=400, detail="Event does not support teams")
    team = Team(
        name=data.name,
        description=data.description,
        event_id=data.event_id,
        created_by=current_user.id,
        max_size=data.max_size,
    )
    db.add(team)
    db.flush()
    leader = TeamMember(team_id=team.id, user_id=current_user.id, role="leader")
    db.add(leader)
    db.commit()
    db.refresh(team)
    return team


@router.get("/", response_model=List[TeamResponse])
def list_teams(
    event_id: Optional[int] = Query(None),
    db: Session = Depends(get_db),
):
    q = db.query(Team)
    if event_id:
        q = q.filter(Team.event_id == event_id)
    return q.all()


@router.get("/{team_id}", response_model=TeamResponse)
def get_team(team_id: int, db: Session = Depends(get_db)):
    team = db.query(Team).filter(Team.id == team_id).first()
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")
    return team


@router.post("/{team_id}/join", response_model=TeamResponse)
def join_team(
    team_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    team = db.query(Team).filter(Team.id == team_id).first()
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")
    if len(team.members) >= team.max_size:
        raise HTTPException(status_code=409, detail="Team is full")
    already = db.query(TeamMember).filter(
        TeamMember.team_id == team_id, TeamMember.user_id == current_user.id
    ).first()
    if already:
        raise HTTPException(status_code=409, detail="Already a team member")
    member = TeamMember(team_id=team_id, user_id=current_user.id, role="member")
    db.add(member)
    db.commit()
    db.refresh(team)
    return team


@router.delete("/{team_id}/leave", status_code=status.HTTP_204_NO_CONTENT)
def leave_team(
    team_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    member = db.query(TeamMember).filter(
        TeamMember.team_id == team_id, TeamMember.user_id == current_user.id
    ).first()
    if not member:
        raise HTTPException(status_code=404, detail="Not a team member")
    db.delete(member)
    db.commit()
