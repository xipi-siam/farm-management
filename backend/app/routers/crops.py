from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import get_current_user, require_roles
from app.models import Crop, User
from app.schemas import CropCreate, CropOut, CropUpdate

router = APIRouter(prefix="/crops", tags=["Crops"])


@router.get("", response_model=list[CropOut])
def list_crops(
    db: Session = Depends(get_db), _: User = Depends(get_current_user)
):
    return db.scalars(select(Crop).order_by(Crop.name)).all()


@router.post("", response_model=CropOut, status_code=201)
def create_crop(
    data: CropCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("admin")),
):
    if db.scalar(select(Crop).where(Crop.name == data.name)):
        raise HTTPException(status_code=400, detail="Crop already exists")
    crop = Crop(**data.model_dump())
    db.add(crop)
    db.commit()
    db.refresh(crop)
    return crop


@router.put("/{crop_id}", response_model=CropOut)
def update_crop(
    crop_id: int,
    data: CropUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("admin")),
):
    crop = db.get(Crop, crop_id)
    if crop is None:
        raise HTTPException(status_code=404, detail="Crop not found")
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(crop, key, value)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail="Crop name already exists")
    db.refresh(crop)
    return crop


@router.delete("/{crop_id}", status_code=204)
def delete_crop(
    crop_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("admin")),
):
    crop = db.get(Crop, crop_id)
    if crop is None:
        raise HTTPException(status_code=404, detail="Crop not found")
    try:
        db.delete(crop)
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=400, detail="Crop is used by fields and cannot be deleted"
        )