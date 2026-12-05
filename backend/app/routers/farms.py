from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.access import (
    VIEW_ALL_ROLES, check_delete, check_edit, check_view, get_farm_or_404,
)
from app.database import get_db
from app.deps import get_current_user, require_roles
from app.models import Farm, User
from app.schemas import FarmCreate, FarmOut, FarmUpdate

router = APIRouter(prefix="/farms", tags=["Farms"])


@router.post("", response_model=FarmOut, status_code=201)
def create_farm(
    data: FarmCreate,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles("farmer", "manager", "admin")),
):
    farm = Farm(owner_id=user.id, **data.model_dump())
    db.add(farm)
    db.commit()
    db.refresh(farm)
    return farm


@router.get("", response_model=list[FarmOut])
def list_farms(
    db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    query = select(Farm).order_by(Farm.id)
    if user.role not in VIEW_ALL_ROLES:
        query = query.where(Farm.owner_id == user.id)
    return db.scalars(query).all()


@router.get("/{farm_id}", response_model=FarmOut)
def get_farm(
    farm_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    farm = get_farm_or_404(db, farm_id)
    check_view(farm, user)
    return farm


@router.put("/{farm_id}", response_model=FarmOut)
def update_farm(
    farm_id: int,
    data: FarmUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    farm = get_farm_or_404(db, farm_id)
    check_edit(farm, user)
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(farm, key, value)
    db.commit()
    db.refresh(farm)
    return farm


@router.delete("/{farm_id}", status_code=204)
def delete_farm(
    farm_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    farm = get_farm_or_404(db, farm_id)
    check_delete(farm, user)
    try:
        db.delete(farm)
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=400, detail="Delete the farm's fields first"
        )