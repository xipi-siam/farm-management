from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.access import VIEW_ALL_ROLES, check_edit, check_view
from app.database import get_db
from app.deps import get_current_user
from app.models import Farm, ProductionRecord, User
from app.models import Field as FieldModel
from app.schemas import (
    ProductionCreate, ProductionOut, ProductionUpdate, SeasonSummary,
)

router = APIRouter(tags=["Production"])


def _field_and_farm(db: Session, field_id: int):
    field = db.get(FieldModel, field_id)
    if field is None:
        raise HTTPException(status_code=404, detail="Field not found")
    return field, db.get(Farm, field.farm_id)


def _record_and_farm(db: Session, record_id: int):
    record = db.get(ProductionRecord, record_id)
    if record is None:
        raise HTTPException(status_code=404, detail="Record not found")
    field = db.get(FieldModel, record.field_id)
    return record, db.get(Farm, field.farm_id)


@router.post(
    "/fields/{field_id}/production", response_model=ProductionOut, status_code=201
)
def create_record(
    field_id: int,
    data: ProductionCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    field, farm = _field_and_farm(db, field_id)
    check_edit(farm, user)
    record = ProductionRecord(field_id=field.id, **data.model_dump())
    db.add(record)
    db.commit()
    db.refresh(record)
    return record


@router.get("/fields/{field_id}/production", response_model=list[ProductionOut])
def list_records(
    field_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    field, farm = _field_and_farm(db, field_id)
    check_view(farm, user)
    return db.scalars(
        select(ProductionRecord)
        .where(ProductionRecord.field_id == field.id)
        .order_by(ProductionRecord.id)
    ).all()


@router.get("/production/summary", response_model=list[SeasonSummary])
def summary_by_season(
    db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    """Total yield and cost per season (for dashboard charts)."""
    query = (
        select(
            ProductionRecord.season,
            func.sum(ProductionRecord.yield_amount),
            func.sum(ProductionRecord.cost),
            func.count(ProductionRecord.id),
        )
        .join(FieldModel, ProductionRecord.field_id == FieldModel.id)
        .join(Farm, FieldModel.farm_id == Farm.id)
        .group_by(ProductionRecord.season)
        .order_by(ProductionRecord.season)
    )
    if user.role not in VIEW_ALL_ROLES:
        query = query.where(Farm.owner_id == user.id)
    return [
        SeasonSummary(
            season=row[0],
            total_yield=row[1] or 0,
            total_cost=row[2] or 0,
            records=row[3],
        )
        for row in db.execute(query).all()
    ]


@router.put("/production/{record_id}", response_model=ProductionOut)
def update_record(
    record_id: int,
    data: ProductionUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    record, farm = _record_and_farm(db, record_id)
    check_edit(farm, user)
    for key, value in data.model_dump(exclude_unset=True, exclude_none=True).items():
        setattr(record, key, value)
    db.commit()
    db.refresh(record)
    return record


@router.delete("/production/{record_id}", status_code=204)
def delete_record(
    record_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    record, farm = _record_and_farm(db, record_id)
    check_edit(farm, user)
    db.delete(record)
    db.commit()