from sqlalchemy import (Column, Integer, String, Boolean, DateTime,
                        ForeignKey, Table, Text, JSON)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base
import uuid as _uuid

# ---------- association tables ----------

event_tags = Table(
    "event_tags", Base.metadata,
    Column("event_id", Integer, ForeignKey("events.id", ondelete="CASCADE"), primary_key=True),
    Column("tag_id",   Integer, ForeignKey("tags.id",   ondelete="CASCADE"), primary_key=True),
)

followers = Table(
    "followers", Base.metadata,
    Column("follower_id", Integer, ForeignKey("users.id"), primary_key=True),
    Column("followed_id", Integer, ForeignKey("users.id"), primary_key=True),
)

post_upvoters = Table(
    "post_upvoters", Base.metadata,
    Column("post_id", Integer, ForeignKey("posts.id", ondelete="CASCADE"), primary_key=True),
    Column("user_id", Integer, ForeignKey("users.id", ondelete="CASCADE"), primary_key=True),
)


# ---------- models ----------

class User(Base):
    __tablename__ = "users"

    id              = Column(Integer, primary_key=True, index=True)
    username        = Column(String(50),  unique=True, index=True, nullable=False)
    email           = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    bio             = Column(Text, nullable=True)
    avatar_url      = Column(String(500), nullable=True)
    location        = Column(String(200), nullable=True)
    skills          = Column(JSON, default=list)
    interests       = Column(JSON, default=list)
    is_active       = Column(Boolean, default=True)
    created_at      = Column(DateTime(timezone=True), server_default=func.now())

    events           = relationship("Event",        back_populates="organizer",   foreign_keys="Event.organizer_id")
    registrations    = relationship("Registration", back_populates="user")
    teams_created    = relationship("Team",         back_populates="creator",     foreign_keys="Team.created_by")
    team_memberships = relationship("TeamMember",   back_populates="user")
    certificates     = relationship("Certificate",  back_populates="user")
    posts            = relationship("Post",         back_populates="author")
    comments         = relationship("Comment",      back_populates="author")
    saved_events     = relationship("SavedEvent",   back_populates="user")
    following        = relationship(
        "User", secondary=followers,
        primaryjoin=id == followers.c.follower_id,
        secondaryjoin=id == followers.c.followed_id,
        backref="followers",
    )


class Tag(Base):
    __tablename__ = "tags"

    id     = Column(Integer, primary_key=True, index=True)
    name   = Column(String(100), unique=True, index=True)
    events = relationship("Event", secondary=event_tags, back_populates="tags")


class Event(Base):
    __tablename__ = "events"

    id                    = Column(Integer, primary_key=True, index=True)
    title                 = Column(String(255), nullable=False, index=True)
    description           = Column(Text, nullable=True)
    short_description     = Column(String(500), nullable=True)
    event_type            = Column(String(50), nullable=False)   # workshop/hackathon/meetup/college_event/community/online
    date_start            = Column(DateTime(timezone=True), nullable=False)
    date_end              = Column(DateTime(timezone=True), nullable=False)
    location              = Column(String(200), nullable=True)
    venue                 = Column(String(300), nullable=True)
    max_capacity          = Column(Integer, default=100)
    current_registrations = Column(Integer, default=0)
    is_featured           = Column(Boolean, default=False)
    status                = Column(String(20), default="published")  # draft/published/cancelled/completed
    registration_deadline = Column(DateTime(timezone=True), nullable=True)
    is_team_event         = Column(Boolean, default=False)
    team_size_limit       = Column(Integer, default=4)
    ai_summary            = Column(Text, nullable=True)
    organizer_id          = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at            = Column(DateTime(timezone=True), server_default=func.now())
    updated_at            = Column(DateTime(timezone=True), onupdate=func.now())

    organizer     = relationship("User",         back_populates="events",        foreign_keys=[organizer_id])
    tags          = relationship("Tag",          secondary=event_tags,           back_populates="events")
    registrations = relationship("Registration", back_populates="event",         cascade="all, delete-orphan")
    teams         = relationship("Team",         back_populates="event",         cascade="all, delete-orphan")
    posts         = relationship("Post",         back_populates="event")
    certificates  = relationship("Certificate",  back_populates="event")
    saved_by      = relationship("SavedEvent",   back_populates="event")


class Registration(Base):
    __tablename__ = "registrations"

    id            = Column(Integer, primary_key=True, index=True)
    user_id       = Column(Integer, ForeignKey("users.id"), nullable=False)
    event_id      = Column(Integer, ForeignKey("events.id", ondelete="CASCADE"), nullable=False)
    status        = Column(String(20), default="registered")  # registered/waitlisted/attended/cancelled
    registered_at = Column(DateTime(timezone=True), server_default=func.now())
    check_in_time = Column(DateTime(timezone=True), nullable=True)
    qr_code       = Column(String(36), default=lambda: str(_uuid.uuid4()))

    user  = relationship("User",  back_populates="registrations")
    event = relationship("Event", back_populates="registrations")


class Team(Base):
    __tablename__ = "teams"

    id          = Column(Integer, primary_key=True, index=True)
    name        = Column(String(100), nullable=False)
    description = Column(Text, nullable=True)
    event_id    = Column(Integer, ForeignKey("events.id", ondelete="CASCADE"), nullable=False)
    created_by  = Column(Integer, ForeignKey("users.id"), nullable=False)
    max_size    = Column(Integer, default=4)
    created_at  = Column(DateTime(timezone=True), server_default=func.now())

    event   = relationship("Event", back_populates="teams")
    creator = relationship("User",  back_populates="teams_created", foreign_keys=[created_by])
    members = relationship("TeamMember", back_populates="team", cascade="all, delete-orphan")


class TeamMember(Base):
    __tablename__ = "team_members"

    id        = Column(Integer, primary_key=True, index=True)
    team_id   = Column(Integer, ForeignKey("teams.id", ondelete="CASCADE"), nullable=False)
    user_id   = Column(Integer, ForeignKey("users.id"), nullable=False)
    role      = Column(String(20), default="member")  # leader/member
    joined_at = Column(DateTime(timezone=True), server_default=func.now())

    team = relationship("Team", back_populates="members")
    user = relationship("User", back_populates="team_memberships")


class Certificate(Base):
    __tablename__ = "certificates"

    id               = Column(Integer, primary_key=True, index=True)
    user_id          = Column(Integer, ForeignKey("users.id"), nullable=False)
    event_id         = Column(Integer, ForeignKey("events.id"), nullable=False)
    certificate_code = Column(String(36), unique=True, default=lambda: str(_uuid.uuid4()))
    issued_at        = Column(DateTime(timezone=True), server_default=func.now())

    user  = relationship("User",  back_populates="certificates")
    event = relationship("Event", back_populates="certificates")


class Post(Base):
    __tablename__ = "posts"

    id         = Column(Integer, primary_key=True, index=True)
    title      = Column(String(255), nullable=False)
    content    = Column(Text, nullable=False)
    post_type  = Column(String(20), default="discussion")  # discussion/update/question/showcase/feedback
    upvotes    = Column(Integer, default=0)
    author_id  = Column(Integer, ForeignKey("users.id"), nullable=False)
    event_id   = Column(Integer, ForeignKey("events.id", ondelete="SET NULL"), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    author   = relationship("User",    back_populates="posts")
    event    = relationship("Event",   back_populates="posts")
    comments = relationship("Comment", back_populates="post", cascade="all, delete-orphan")
    upvoters = relationship("User",    secondary="post_upvoters")


class Comment(Base):
    __tablename__ = "comments"

    id         = Column(Integer, primary_key=True, index=True)
    content    = Column(Text, nullable=False)
    upvotes    = Column(Integer, default=0)
    author_id  = Column(Integer, ForeignKey("users.id"), nullable=False)
    post_id    = Column(Integer, ForeignKey("posts.id", ondelete="CASCADE"), nullable=False)
    parent_id  = Column(Integer, ForeignKey("comments.id", ondelete="CASCADE"), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    author  = relationship("User",    back_populates="comments")
    post    = relationship("Post",    back_populates="comments")
    replies = relationship("Comment", backref="parent", remote_side=[id])


class SavedEvent(Base):
    __tablename__ = "saved_events"

    id       = Column(Integer, primary_key=True, index=True)
    user_id  = Column(Integer, ForeignKey("users.id"), nullable=False)
    event_id = Column(Integer, ForeignKey("events.id", ondelete="CASCADE"), nullable=False)
    saved_at = Column(DateTime(timezone=True), server_default=func.now())

    user  = relationship("User",  back_populates="saved_events")
    event = relationship("Event", back_populates="saved_by")


class Notification(Base):
    __tablename__ = "notifications"

    id         = Column(Integer, primary_key=True, index=True)
    user_id    = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    message    = Column(String(500), nullable=False)
    is_read    = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User")
