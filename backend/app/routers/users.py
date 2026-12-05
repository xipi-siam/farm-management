from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import require_roles
from app.models import User
from app.schemas import ActiveUpdate, AdminUserCreate, RoleUpdate, UserOut
from app.security import hash_password

router = APIRouter(prefix="/users", tags=["Users"])


@router.post("", response_model=UserOut, status_code=201)
def create_user(
    data: AdminUserCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("admin")),
):
    """Admins create accounts with any role."""
    email = data.email.lower()
    if db.scalar(select(User).where(User.email == email)):
        raise HTTPException(status_code=400, detail="Email already registered")
    user = User(
        name=data.name,
        email=email,
        password_hash=hash_password(data.password),
        role=data.role,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@router.get("/workers", response_model=list[UserOut])
def list_workers(
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("admin", "manager")),
):
    """Managers use this list to pick who gets a task."""
    return db.scalars(
        select(User)
        .where(User.role == "worker", User.is_active.is_(True))
        .order_by(User.name)
    ).all()


@router.put("/{user_id}/role", response_model=UserOut)
def change_role(
    user_id: int,
    data: RoleUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_roles("admin")),
):
    if user_id == admin.id:
        raise HTTPException(status_code=400, detail="You cannot change your own role")
    target = db.get(User, user_id)
    if target is None:
        raise HTTPException(status_code=404, detail="User not found")
    target.role = data.role
    db.commit()
    db.refresh(target)
    return target


@router.put("/{user_id}/active", response_model=UserOut)
def set_active(
    user_id: int,
    data: ActiveUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_roles("admin")),
):
    if user_id == admin.id:
        raise HTTPException(status_code=400, detail="You cannot disable yourself")
    target = db.get(User, user_id)
    if target is None:
        raise HTTPException(status_code=404, detail="User not found")
    target.is_active = data.is_active
    db.commit()
    db.refresh(target)
    return target