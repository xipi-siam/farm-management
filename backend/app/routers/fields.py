from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.access import check_edit, check_view, get_farm_or_404
from app.database import get_db
from app.deps import get_current_user
from app.models import Crop, Farm, User
from app.models import Field as FieldModel
from app.schemas import FieldCreate, FieldOut, FieldUpdate

router = APIRouter(tags=["Fields"])


def _check_crop(db: Session, crop_id):
    if crop_id is not None and db.get(Crop, crop_id) is None:
        raise HTTPException(status_code=400, detail="Crop does not exist")


def _get_field_or_404(db: Session, field_id: int) -> FieldModel:
    field = db.get(FieldModel, field_id)
    if field is None:
        raise HTTPException(status_code=404, detail="Field not found")
    return field


@router.post("/farms/{farm_id}/fields", response_model=FieldOut, status_code=201)
def create_field(
    farm_id: int,
    data: FieldCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    farm = get_farm_or_404(db, farm_id)
    check_edit(farm, user)
    _check_crop(db, data.crop_id)
    field = FieldModel(farm_id=farm.id, **data.model_dump())
    db.add(field)
    db.commit()
    db.refresh(field)
    return field


@router.get("/farms/{farm_id}/fields", response_model=list[FieldOut])
def list_fields(
    farm_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    farm = get_farm_or_404(db, farm_id)
    check_view(farm, user)
    return db.scalars(
        select(FieldModel).where(FieldModel.farm_id == farm.id).order_by(FieldModel.id)
    ).all()


@router.get("/fields/{field_id}", response_model=FieldOut)
def get_field(
    field_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    field = _get_field_or_404(db, field_id)
    check_view(db.get(Farm, field.farm_id), user)
    return field


@router.put("/fields/{field_id}", response_model=FieldOut)
def update_field(
    field_id: int,
    data: FieldUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    field = _get_field_or_404(db, field_id)
    check_edit(db.get(Farm, field.farm_id), user)
    changes = data.model_dump(exclude_unset=True)
    if "crop_id" in changes:
        _check_crop(db, changes["crop_id"])
    for key, value in changes.items():
        setattr(field, key, value)
    db.commit()
    db.refresh(field)
    return field


@router.delete("/fields/{field_id}", status_code=204)
def delete_field(
    field_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    field = _get_field_or_404(db, field_id)
    check_edit(db.get(Farm, field.farm_id), user)
    try:
        db.delete(field)
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=400,
            detail="Field has schedules, tasks or reports and cannot be deleted",
        )