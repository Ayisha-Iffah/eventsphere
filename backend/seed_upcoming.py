"""
Adds upcoming events (future dates) and registers seed users for them.
Run:  docker exec eventsphere-backend-1 python seed_upcoming.py
"""
import sys
sys.path.insert(0, "/app")

from datetime import datetime, timedelta, timezone
from app.core.database import SessionLocal
from app.models.models import User, Event, Registration

def ft(days: int, hour: int = 10) -> datetime:
    base = datetime.now(timezone.utc) + timedelta(days=days)
    return base.replace(hour=hour, minute=0, second=0, microsecond=0)

UPCOMING_EVENTS = [
    dict(
        title="React & TypeScript Masterclass 2027",
        description="A deep-dive workshop on building production-grade React apps with TypeScript, Zustand, and React Query.",
        event_type="workshop",
        location="Bangalore",
        date_start=ft(5, 10),
        date_end=ft(5, 17),
        max_capacity=80,
        current_registrations=34,
        is_featured=True,
    ),
    dict(
        title="AI Hackathon: Build with Llama",
        description="48-hour hackathon to build AI-powered products using open-source LLMs. Prizes worth ₹5L.",
        event_type="hackathon",
        location="Hyderabad",
        date_start=ft(10, 9),
        date_end=ft(12, 18),
        max_capacity=200,
        current_registrations=120,
        is_featured=True,
    ),
    dict(
        title="Cloud Native & DevOps Summit",
        description="Two-day summit covering Kubernetes, GitOps, Terraform, and cloud-native patterns.",
        event_type="workshop",
        location="Mumbai",
        date_start=ft(15, 9),
        date_end=ft(16, 18),
        max_capacity=150,
        current_registrations=67,
        is_featured=False,
    ),
    dict(
        title="Open Source Meetup — December Edition",
        description="Monthly meetup for open-source contributors. Lightning talks, project showcases, and networking.",
        event_type="meetup",
        location="Bangalore",
        date_start=ft(8, 18),
        date_end=ft(8, 21),
        max_capacity=100,
        current_registrations=45,
        is_featured=False,
    ),
    dict(
        title="Web3 & DeFi Developer Workshop",
        description="Learn to build decentralized apps on Ethereum — Solidity, Hardhat, and Ethers.js.",
        event_type="online",
        location="Online",
        date_start=ft(20, 14),
        date_end=ft(20, 17),
        max_capacity=500,
        current_registrations=210,
        is_featured=True,
    ),
    dict(
        title="Data Science College Conclave",
        description="Inter-college data science competition and talks by industry experts.",
        event_type="college_event",
        location="Chennai",
        date_start=ft(25, 10),
        date_end=ft(26, 17),
        max_capacity=300,
        current_registrations=189,
        is_featured=False,
    ),
    dict(
        title="Community Builders Networking Night",
        description="An evening of networking for tech community leaders, startup founders, and developers.",
        event_type="community",
        location="Delhi",
        date_start=ft(30, 18),
        date_end=ft(30, 21),
        max_capacity=60,
        current_registrations=22,
        is_featured=False,
    ),
]

def main():
    db = SessionLocal()
    try:
        organizer = db.query(User).first()
        if not organizer:
            print("No users found — run seed.py first")
            return

        all_users = db.query(User).limit(5).all()
        added = 0

        for ev_data in UPCOMING_EVENTS:
            exists = db.query(Event).filter(Event.title == ev_data["title"]).first()
            if exists:
                print(f"  skip (exists): {ev_data['title']}")
                # still register users if not registered
                event = exists
            else:
                event = Event(
                    **ev_data,
                    organizer_id=organizer.id,
                    registration_deadline=ev_data["date_start"] - timedelta(days=1),
                    status="published",
                )
                db.add(event)
                db.flush()
                added += 1
                print(f"  added: {ev_data['title']}")

            # register first 3 seed users
            for user in all_users[:3]:
                reg_exists = db.query(Registration).filter(
                    Registration.event_id == event.id,
                    Registration.user_id == user.id,
                ).first()
                if not reg_exists:
                    db.add(Registration(
                        event_id=event.id,
                        user_id=user.id,
                        status="registered",
                    ))

        db.commit()
        print(f"\nDone — {added} new upcoming events added.")
    finally:
        db.close()

if __name__ == "__main__":
    main()
