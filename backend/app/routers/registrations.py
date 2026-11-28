from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime
from typing import List
import uuid

from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.models import Event, Registration, User
from app.models.schemas import RegistrationResponse

router = APIRouter(prefix="/api/events", tags=["registrations"])


@router.get("/registrations/my", response_model=List[RegistrationResponse])
def my_registrations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(Registration)
        .filter(Registration.user_id == current_user.id)
        .order_by(Registration.registered_at.desc())
        .all()
    )


@router.post("/{event_id}/register", response_model=RegistrationResponse)
def register_for_event(
    event_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    event = db.query(Event).with_for_update().filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    if event.status != "published":
        raise HTTPException(status_code=400, detail="Event is not open for registration")

    existing = db.query(Registration).filter(
        Registration.user_id == current_user.id,
        Registration.event_id == event_id,
        Registration.status.in_(["registered", "waitlisted"]),
    ).first()
    if existing:
        raise HTTPException(status_code=409, detail="Already registered or waitlisted")

    is_waitlisted = event.current_registrations >= event.max_capacity
    reg = Registration(
        user_id=current_user.id,
        event_id=event_id,
        status="waitlisted" if is_waitlisted else "registered",
        qr_code=str(uuid.uuid4()),
    )
    db.add(reg)
    if not is_waitlisted:
        event.current_registrations += 1
    db.commit()
    db.refresh(reg)
    return reg


@router.delete("/{event_id}/register", status_code=status.HTTP_204_NO_CONTENT)
def cancel_registration(
    event_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    reg = db.query(Registration).filter(
        Registration.user_id == current_user.id,
        Registration.event_id == event_id,
        Registration.status.in_(["registered", "waitlisted"]),
    ).first()
    if not reg:
        raise HTTPException(status_code=404, detail="Registration not found")

    was_registered = reg.status == "registered"
    reg.status = "cancelled"
    if was_registered:
        event = db.query(Event).filter(Event.id == event_id).first()
        if event:
            event.current_registrations = max(0, event.current_registrations - 1)
            # promote first waitlisted
            waitlisted = (
                db.query(Registration)
                .filter(Registration.event_id == event_id, Registration.status == "waitlisted")
                .order_by(Registration.registered_at)
                .first()
            )
            if waitlisted:
                waitlisted.status = "registered"
                event.current_registrations += 1
    db.commit()


@router.post("/{event_id}/checkin", response_model=RegistrationResponse)
def checkin(
    event_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    reg = db.query(Registration).filter(
        Registration.user_id == current_user.id,
        Registration.event_id == event_id,
        Registration.status == "registered",
    ).first()
    if not reg:
        raise HTTPException(status_code=404, detail="No active registration found")
    reg.status = "attended"
    reg.check_in_time = datetime.utcnow()
    db.commit()
    db.refresh(reg)
    return reg


@router.get("/{event_id}/attendees", response_model=List[RegistrationResponse])
def list_attendees(
    event_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    if event.organizer_id != current_user.id:
        raise HTTPException(status_code=403, detail="Only organizer can view attendees")
    return db.query(Registration).filter(Registration.event_id == event_id).all()


@router.get("/{event_id}/my-registration", response_model=RegistrationResponse)
def my_registration(
    event_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    reg = db.query(Registration).filter(
        Registration.user_id == current_user.id,
        Registration.event_id == event_id,
    ).order_by(Registration.registered_at.desc()).first()
    if not reg:
        raise HTTPException(status_code=404, detail="Not registered")
    return reg
