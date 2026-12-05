from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import get_current_user, require_roles
from app.models import Advisory, Notification, User
from app.schemas import AdvisoryCreate, AdvisoryOut, AdvisoryUpdate

router = APIRouter(prefix="/advisories", tags=["Advisories"])


def _get_owned(db: Session, advisory_id: int, user: User) -> Advisory:
    advisory = db.get(Advisory, advisory_id)
    if advisory is None:
        raise HTTPException(status_code=404, detail="Advisory not found")
    if user.role != "admin" and advisory.officer_id != user.id:
        raise HTTPException(status_code=403, detail="This is not your advisory")
    return advisory


@router.get("", response_model=list[AdvisoryOut])
def list_advisories(
    db: Session = Depends(get_db), _: User = Depends(get_current_user)
):
    return db.scalars(select(Advisory).order_by(Advisory.created_at.desc())).all()


@router.post("", response_model=AdvisoryOut, status_code=201)
def create_advisory(
    data: AdvisoryCreate,
    db: Session = Depends(get_db),
    officer: User = Depends(require_roles("officer", "admin")),
):
    advisory = Advisory(officer_id=officer.id, **data.model_dump())
    db.add(advisory)

    farmer_ids = db.scalars(
        select(User.id).where(User.role == "farmer", User.is_active.is_(True))
    ).all()
    db.add_all(
        Notification(user_id=fid, message=f"New advisory: {data.title[:200]}")
        for fid in farmer_ids
    )
    db.commit()
    db.refresh(advisory)
    return advisory


@router.put("/{advisory_id}", response_model=AdvisoryOut)
def update_advisory(
    advisory_id: int,
    data: AdvisoryUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles("officer", "admin")),
):
    advisory = _get_owned(db, advisory_id, user)
    for key, value in data.model_dump(exclude_unset=True, exclude_none=True).items():
        setattr(advisory, key, value)
    db.commit()
    db.refresh(advisory)
    return advisory


@router.delete("/{advisory_id}", status_code=204)
def delete_advisory(
    advisory_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles("officer", "admin")),
):
    advisory = _get_owned(db, advisory_id, user)
    db.delete(advisory)
    db.commit()