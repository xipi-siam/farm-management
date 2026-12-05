from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from PIL import Image, UnidentifiedImageError
import io

from app.deps import get_current_user
from app.disease_info import describe
from app.ml import predict_crop, predict_disease_top
from app.models import User
from app.schemas import (
    CropChoice, CropPredictIn, CropPredictOut,
    DiseaseChoice, DiseasePredictOut,
)

router = APIRouter(prefix="/predict", tags=["ML predictions"])

ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp"}
MAX_BYTES = 5 * 1024 * 1024  # 5 MB
LOW_CONFIDENCE = 0.60


@router.post("/crop", response_model=CropPredictOut)
def recommend_crop(data: CropPredictIn, _: User = Depends(get_current_user)):
    try:
        results = predict_crop(data.model_dump())
    except FileNotFoundError:
        raise HTTPException(
            status_code=503,
            detail="Crop model files are missing from app/ml_models.",
        )
    best_name, best_conf = results[0]
    return CropPredictOut(
        recommended_crop=best_name,
        confidence=round(best_conf, 4),
        alternatives=[
            CropChoice(crop=name, confidence=round(conf, 4))
            for name, conf in results[1:]
        ],
    )


@router.post("/disease", response_model=DiseasePredictOut)
def detect_disease(
    image: UploadFile = File(...), _: User = Depends(get_current_user)
):
    """Analyse a leaf photo. Nothing is saved; use /disease-reports to save one."""
    if image.content_type not in ALLOWED_TYPES:
        raise HTTPException(status_code=400, detail="Only JPG, PNG or WEBP images are allowed")

    data = image.file.read(MAX_BYTES + 1)
    if len(data) > MAX_BYTES:
        raise HTTPException(status_code=413, detail="Image is larger than 5 MB")
    try:
        Image.open(io.BytesIO(data)).verify()
    except (UnidentifiedImageError, OSError):
        raise HTTPException(status_code=400, detail="File is not a valid image")

    try:
        results = predict_disease_top(data, top_n=3)
    except FileNotFoundError:
        raise HTTPException(
            status_code=503,
            detail="Disease model files are missing from app/ml_models.",
        )
    except ImportError:
        raise HTTPException(
            status_code=503, detail="onnxruntime is not installed on the server."
        )

    best_name, best_conf = results[0]
    info = describe(best_name)
    alternatives = []
    for name, conf in results[1:]:
        alt = describe(name)
        alternatives.append(
            DiseaseChoice(
                plant=alt["plant"], condition=alt["condition"],
                confidence=round(conf, 4),
            )
        )
    return DiseasePredictOut(
        plant=info["plant"],
        condition=info["condition"],
        is_healthy=info["is_healthy"],
        confidence=round(best_conf, 4),
        advice=info["advice"],
        low_confidence=best_conf < LOW_CONFIDENCE,
        alternatives=alternatives,
    )