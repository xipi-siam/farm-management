import datetime as dt

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.access import VIEW_ALL_ROLES, check_edit, check_view
from app.database import get_db
from app.deps import get_current_user
from app.models import Farm, Schedule, User
from app.models import Field as FieldModel
from app.schemas import ScheduleCreate, ScheduleOut, ScheduleUpdate

router = APIRouter(tags=["Schedules"])


def _get_field_farm(db: Session, field_id: int):
    field = db.get(FieldModel, field_id)
    if field is None:
        raise HTTPException(status_code=404, detail="Field not found")
    return field, db.get(Farm, field.farm_id)


def _get_schedule_farm(db: Session, schedule_id: int):
    schedule = db.get(Schedule, schedule_id)
    if schedule is None:
        raise HTTPException(status_code=404, detail="Schedule not found")
    field = db.get(FieldModel, schedule.field_id)
    return schedule, db.get(Farm, field.farm_id)


@router.post("/fields/{field_id}/schedules", response_model=ScheduleOut, status_code=201)
def create_schedule(
    field_id: int,
    data: ScheduleCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    field, farm = _get_field_farm(db, field_id)
    check_edit(farm, user)
    schedule = Schedule(field_id=field.id, **data.model_dump())
    db.add(schedule)
    db.commit()
    db.refresh(schedule)
    return schedule


@router.get("/fields/{field_id}/schedules", response_model=list[ScheduleOut])
def list_schedules(
    field_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    field, farm = _get_field_farm(db, field_id)
    check_view(farm, user)
    return db.scalars(
        select(Schedule).where(Schedule.field_id == field.id).order_by(Schedule.date)
    ).all()


@router.get("/schedules/upcoming", response_model=list[ScheduleOut])
def upcoming_schedules(
    db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    """Pending schedules from today onwards (used by dashboards)."""
    query = (
        select(Schedule)
        .join(FieldModel, Schedule.field_id == FieldModel.id)
        .join(Farm, FieldModel.farm_id == Farm.id)
        .where(Schedule.date >= dt.date.today(), Schedule.status == "pending")
        .order_by(Schedule.date)
    )
    if user.role not in VIEW_ALL_ROLES:
        query = query.where(Farm.owner_id == user.id)
    return db.scalars(query).all()


@router.put("/schedules/{schedule_id}", response_model=ScheduleOut)
def update_schedule(
    schedule_id: int,
    data: ScheduleUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    schedule, farm = _get_schedule_farm(db, schedule_id)
    check_edit(farm, user)
    for key, value in data.model_dump(exclude_unset=True, exclude_none=True).items():
        setattr(schedule, key, value)
    db.commit()
    db.refresh(schedule)
    return schedule


@router.delete("/schedules/{schedule_id}", status_code=204)
def delete_schedule(
    schedule_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    schedule, farm = _get_schedule_farm(db, schedule_id)
    check_edit(farm, user)
    db.delete(schedule)
    db.commit()