import io
import uuid
from typing import Optional

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from PIL import Image, UnidentifiedImageError
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.access import VIEW_ALL_ROLES, check_delete, check_view
from app.database import get_db
from app.deps import get_current_user, require_roles
from app.ml import predict_disease
from app.models import DiseaseReport, Farm, Notification, User
from app.models import Field as FieldModel
from app.paths import DISEASE_DIR
from app.schemas import DiseaseReportOut, ReviewIn

router = APIRouter(prefix="/disease-reports", tags=["Disease reports"])

ALLOWED_TYPES = {"image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp"}
MAX_BYTES = 5 * 1024 * 1024  # 5 MB


def _report_and_farm(db: Session, report_id: int):
    report = db.get(DiseaseReport, report_id)
    if report is None:
        raise HTTPException(status_code=404, detail="Report not found")
    field = db.get(FieldModel, report.field_id)
    return report, db.get(Farm, field.farm_id)


@router.post("", response_model=DiseaseReportOut, status_code=201)
def upload_report(
    field_id: int = Form(...),
    image: UploadFile = File(...),
    db: Session = Depends(get_db),
    user: User = Depends(require_roles("farmer", "manager", "worker", "admin")),
):
    field = db.get(FieldModel, field_id)
    if field is None:
        raise HTTPException(status_code=404, detail="Field not found")
    farm = db.get(Farm, field.farm_id)
    check_view(farm, user)

    ext = ALLOWED_TYPES.get(image.content_type)
    if ext is None:
        raise HTTPException(status_code=400, detail="Only JPG, PNG or WEBP images are allowed")

    data = image.file.read(MAX_BYTES + 1)
    if len(data) > MAX_BYTES:
        raise HTTPException(status_code=413, detail="Image is larger than 5 MB")
    try:
        Image.open(io.BytesIO(data)).verify()
    except (UnidentifiedImageError, OSError):
        raise HTTPException(status_code=400, detail="File is not a valid image")

    filename = f"{uuid.uuid4().hex}{ext}"
    (DISEASE_DIR / filename).write_bytes(data)

    disease, confidence = predict_disease(data)
    report = DiseaseReport(
        field_id=field.id,
        uploaded_by=user.id,
        image_path=f"disease/{filename}",
        predicted_disease=disease,
        confidence=confidence,
    )
    db.add(report)
    db.flush()  # gives the report an id

    officers = db.scalars(
        select(User).where(User.role == "officer", User.is_active.is_(True))
    ).all()
    for officer in officers:
        db.add(
            Notification(
                user_id=officer.id,
                message=f"New disease report #{report.id} from {farm.name}",
            )
        )
    db.commit()
    db.refresh(report)
    return report


@router.get("", response_model=list[DiseaseReportOut])
def list_reports(
    status: Optional[str] = None,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    query = select(DiseaseReport).order_by(DiseaseReport.created_at.desc())
    if user.role not in VIEW_ALL_ROLES:
        query = (
            query.join(FieldModel, DiseaseReport.field_id == FieldModel.id)
            .join(Farm, FieldModel.farm_id == Farm.id)
            .where(Farm.owner_id == user.id)
        )
    if status:
        query = query.where(DiseaseReport.status == status)
    return db.scalars(query).all()


@router.get("/{report_id}", response_model=DiseaseReportOut)
def get_report(
    report_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    report, farm = _report_and_farm(db, report_id)
    check_view(farm, user)
    return report


@router.put("/{report_id}/review", response_model=DiseaseReportOut)
def review_report(
    report_id: int,
    data: ReviewIn,
    db: Session = Depends(get_db),
    officer: User = Depends(require_roles("officer", "admin")),
):
    report, farm = _report_and_farm(db, report_id)
    report.officer_id = officer.id
    report.officer_recommendation = data.recommendation
    report.status = data.status

    for user_id in {report.uploaded_by, farm.owner_id}:
        db.add(
            Notification(
                user_id=user_id,
                message=f"Officer replied to disease report #{report.id}",
            )
        )
    db.commit()
    db.refresh(report)
    return report


@router.delete("/{report_id}", status_code=204)
def delete_report(
    report_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    report, farm = _report_and_farm(db, report_id)
    check_delete(farm, user)
    image_file = DISEASE_DIR / report.image_path.split("/", 1)[1]
    db.delete(report)
    db.commit()
    image_file.unlink(missing_ok=True)