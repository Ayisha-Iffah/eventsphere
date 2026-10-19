from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import uuid

from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.models import Certificate, Registration, Event, User
from app.models.schemas import CertificateResponse

router = APIRouter(prefix="/api/certificates", tags=["certificates"])


@router.post("/issue/{event_id}", response_model=List[CertificateResponse])
def issue_certificates(
    event_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    if event.organizer_id != current_user.id:
        raise HTTPException(status_code=403, detail="Only organizer can issue certificates")
    attended = db.query(Registration).filter(
        Registration.event_id == event_id,
        Registration.status == "attended",
    ).all()
    issued = []
    for reg in attended:
        existing = db.query(Certificate).filter(
            Certificate.user_id == reg.user_id,
            Certificate.event_id == event_id,
        ).first()
        if not existing:
            cert = Certificate(
                user_id=reg.user_id,
                event_id=event_id,
                certificate_code=str(uuid.uuid4()),
            )
            db.add(cert)
            issued.append(cert)
    db.commit()
    for c in issued:
        db.refresh(c)
    return issued


@router.get("/verify/{code}")
def verify_certificate(code: str, db: Session = Depends(get_db)):
    cert = db.query(Certificate).filter(Certificate.certificate_code == code).first()
    if not cert:
        raise HTTPException(status_code=404, detail="Certificate not found")
    return {
        "valid": True,
        "certificate_code": cert.certificate_code,
        "issued_at": cert.issued_at,
        "user": cert.user.username,
        "event": cert.event.title,
    }


@router.get("/my", response_model=List[CertificateResponse])
def my_certificates(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return db.query(Certificate).filter(Certificate.user_id == current_user.id).all()
