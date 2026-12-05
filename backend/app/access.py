from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models import Farm, User

VIEW_ALL_ROLES = {"admin", "manager", "officer", "worker"}
EDIT_ALL_ROLES = {"admin", "manager"}


def get_farm_or_404(db: Session, farm_id: int) -> Farm:
    farm = db.get(Farm, farm_id)
    if farm is None:
        raise HTTPException(status_code=404, detail="Farm not found")
    return farm


def check_view(farm: Farm, user: User) -> None:
    if user.role not in VIEW_ALL_ROLES and farm.owner_id != user.id:
        raise HTTPException(status_code=403, detail="This is not your farm")


def check_edit(farm: Farm, user: User) -> None:
    if user.role not in EDIT_ALL_ROLES and farm.owner_id != user.id:
        raise HTTPException(status_code=403, detail="You cannot change this farm")


def check_delete(farm: Farm, user: User) -> None:
    if user.role != "admin" and farm.owner_id != user.id:
        raise HTTPException(status_code=403, detail="You cannot delete this farm")