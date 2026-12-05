from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import get_current_user, require_roles
from app.models import Notification, Task, User
from app.models import Field as FieldModel
from app.schemas import TaskCreate, TaskOut, TaskStatusUpdate

router = APIRouter(prefix="/tasks", tags=["Tasks"])


@router.post("", response_model=TaskOut, status_code=201)
def create_task(
    data: TaskCreate,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles("manager", "admin")),
):
    worker = db.get(User, data.assigned_to)
    if worker is None or not worker.is_active or worker.role != "worker":
        raise HTTPException(
            status_code=400, detail="assigned_to must be an active field worker"
        )
    if db.get(FieldModel, data.field_id) is None:
        raise HTTPException(status_code=400, detail="Field does not exist")

    task = Task(assigned_by=user.id, **data.model_dump())
    db.add(task)
    db.add(
        Notification(
            user_id=worker.id, message=f"New task: {data.description[:200]}"
        )
    )
    db.commit()
    db.refresh(task)
    return task


@router.get("", response_model=list[TaskOut])
def list_all_tasks(
    status: Optional[str] = None,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("manager", "admin")),
):
    query = select(Task).order_by(Task.due_date)
    if status:
        query = query.where(Task.status == status)
    return db.scalars(query).all()


@router.get("/my", response_model=list[TaskOut])
def my_tasks(
    status: Optional[str] = None,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    query = select(Task).where(Task.assigned_to == user.id).order_by(Task.due_date)
    if status:
        query = query.where(Task.status == status)
    return db.scalars(query).all()


@router.put("/{task_id}/status", response_model=TaskOut)
def update_task_status(
    task_id: int,
    data: TaskStatusUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    task = db.get(Task, task_id)
    if task is None:
        raise HTTPException(status_code=404, detail="Task not found")
    if user.role not in ("manager", "admin") and task.assigned_to != user.id:
        raise HTTPException(status_code=403, detail="This is not your task")

    task.status = data.status
    if data.status == "done" and task.assigned_by and task.assigned_by != user.id:
        db.add(
            Notification(
                user_id=task.assigned_by,
                message=f"{user.name} completed: {task.description[:150]}",
            )
        )
    db.commit()
    db.refresh(task)
    return task


@router.delete("/{task_id}", status_code=204)
def delete_task(
    task_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("manager", "admin")),
):
    task = db.get(Task, task_id)
    if task is None:
        raise HTTPException(status_code=404, detail="Task not found")
    db.delete(task)
    db.commit()