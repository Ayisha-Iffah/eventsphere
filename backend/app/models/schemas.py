from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional, List


# ─── Auth / User ──────────────────────────────────────────────────────────────

class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str
    bio: Optional[str] = None
    location: Optional[str] = None
    skills: List[str] = []
    interests: List[str] = []


class UserUpdate(BaseModel):
    bio: Optional[str] = None
    location: Optional[str] = None
    skills: Optional[List[str]] = None
    interests: Optional[List[str]] = None


class UserResponse(BaseModel):
    id: int
    username: str
    email: str
    bio: Optional[str] = None
    avatar_url: Optional[str] = None
    location: Optional[str] = None
    skills: List[str] = []
    interests: List[str] = []
    created_at: datetime

    class Config:
        from_attributes = True


class PublicUserResponse(BaseModel):
    """Used for public-facing endpoints — email is intentionally omitted."""
    id: int
    username: str
    bio: Optional[str] = None
    avatar_url: Optional[str] = None
    location: Optional[str] = None
    skills: List[str] = []
    interests: List[str] = []
    created_at: datetime

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


# ─── Tags ─────────────────────────────────────────────────────────────────────

class TagSchema(BaseModel):
    id: int
    name: str

    class Config:
        from_attributes = True


# ─── Events ───────────────────────────────────────────────────────────────────

class EventCreate(BaseModel):
    title: str
    description: Optional[str] = None
    short_description: Optional[str] = None
    event_type: str                       # workshop/hackathon/meetup/college_event/community/online
    date_start: datetime
    date_end: datetime
    location: Optional[str] = None
    venue: Optional[str] = None
    max_capacity: int = 100
    is_featured: bool = False
    registration_deadline: Optional[datetime] = None
    is_team_event: bool = False
    team_size_limit: int = 4
    tags: List[str] = []


class EventUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    short_description: Optional[str] = None
    event_type: Optional[str] = None
    date_start: Optional[datetime] = None
    date_end: Optional[datetime] = None
    location: Optional[str] = None
    venue: Optional[str] = None
    max_capacity: Optional[int] = None
    is_featured: Optional[bool] = None
    registration_deadline: Optional[datetime] = None
    status: Optional[str] = None
    tags: Optional[List[str]] = None


class EventResponse(BaseModel):
    id: int
    title: str
    description: Optional[str] = None
    short_description: Optional[str] = None
    event_type: str
    date_start: datetime
    date_end: datetime
    location: Optional[str] = None
    venue: Optional[str] = None
    max_capacity: int
    current_registrations: int
    is_featured: bool
    status: str
    registration_deadline: Optional[datetime] = None
    is_team_event: bool
    team_size_limit: int
    ai_summary: Optional[str] = None
    organizer: UserResponse
    tags: List[TagSchema] = []
    created_at: datetime

    class Config:
        from_attributes = True


# ─── Registrations ────────────────────────────────────────────────────────────

class RegistrationResponse(BaseModel):
    id: int
    user_id: int
    event_id: int
    status: str
    registered_at: datetime
    check_in_time: Optional[datetime] = None
    qr_code: Optional[str] = None
    user: Optional[UserResponse] = None
    event: Optional['EventResponse'] = None

    class Config:
        from_attributes = True


# ─── Teams ────────────────────────────────────────────────────────────────────

class TeamCreate(BaseModel):
    name: str
    description: Optional[str] = None
    event_id: int
    max_size: int = 4


class TeamMemberResponse(BaseModel):
    id: int
    user: UserResponse
    role: str
    joined_at: datetime

    class Config:
        from_attributes = True


class TeamResponse(BaseModel):
    id: int
    name: str
    description: Optional[str] = None
    event_id: int
    creator: UserResponse
    max_size: int
    members: List[TeamMemberResponse] = []
    created_at: datetime

    class Config:
        from_attributes = True


# ─── Certificates ─────────────────────────────────────────────────────────────

class CertificateResponse(BaseModel):
    id: int
    user: UserResponse
    event: EventResponse
    certificate_code: str
    issued_at: datetime

    class Config:
        from_attributes = True


# ─── Community ────────────────────────────────────────────────────────────────

class PostCreate(BaseModel):
    title: str
    content: str
    post_type: str = "discussion"
    event_id: Optional[int] = None


class PostResponse(BaseModel):
    id: int
    title: str
    content: str
    post_type: str
    upvotes: int
    author: UserResponse
    event_id: Optional[int] = None
    created_at: datetime

    class Config:
        from_attributes = True


class CommentCreate(BaseModel):
    content: str
    parent_id: Optional[int] = None


class CommentResponse(BaseModel):
    id: int
    content: str
    upvotes: int
    author: UserResponse
    post_id: int
    parent_id: Optional[int] = None
    created_at: datetime

    class Config:
        from_attributes = True


# ─── AI ───────────────────────────────────────────────────────────────────────

class SearchQuery(BaseModel):
    query: str
    limit: int = 10


class SearchResult(BaseModel):
    event_id: int
    title: str
    description: Optional[str] = None
    event_type: str
    score: float
    date_start: Optional[datetime] = None
    location: Optional[str] = None


class RecommendRequest(BaseModel):
    interests: List[str] = []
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
