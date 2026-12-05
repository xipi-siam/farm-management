import datetime as dt

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import require_roles
from app.models import Equipment, User
from app.schemas import (
    EquipmentCreate, EquipmentOut, EquipmentStatusUpdate, EquipmentUpdate,
)

router = APIRouter(prefix="/equipment", tags=["Equipment"])


def _get_or_404(db: Session, equipment_id: int) -> Equipment:
    item = db.get(Equipment, equipment_id)
    if item is None:
        raise HTTPException(status_code=404, detail="Equipment not found")
    return item


@router.get("", response_model=list[EquipmentOut])
def list_equipment(
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("manager", "admin", "worker")),
):
    return db.scalars(select(Equipment).order_by(Equipment.name)).all()


@router.post("", response_model=EquipmentOut, status_code=201)
def create_equipment(
    data: EquipmentCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("manager", "admin")),
):
    item = Equipment(**data.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.put("/{equipment_id}", response_model=EquipmentOut)
def update_equipment(
    equipment_id: int,
    data: EquipmentUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("manager", "admin")),
):
    item = _get_or_404(db, equipment_id)
    for key, value in data.model_dump(exclude_unset=True, exclude_none=True).items():
        setattr(item, key, value)
    db.commit()
    db.refresh(item)
    return item


@router.put("/{equipment_id}/status", response_model=EquipmentOut)
def update_status(
    equipment_id: int,
    data: EquipmentStatusUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("worker", "manager", "admin")),
):
    item = _get_or_404(db, equipment_id)
    item.status = data.status
    if data.status == "in_use":
        item.last_used = dt.datetime.utcnow()
    db.commit()
    db.refresh(item)
    return item


@router.delete("/{equipment_id}", status_code=204)
def delete_equipment(
    equipment_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("manager", "admin")),
):
    item = _get_or_404(db, equipment_id)
    db.delete(item)
    db.commit()