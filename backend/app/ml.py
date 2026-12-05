import io
import json
from functools import lru_cache
from pathlib import Path
from typing import Optional

import joblib
import numpy as np
import pandas as pd
from PIL import Image

MODEL_DIR = Path(__file__).resolve().parent / "ml_models"


# ---------------- Crop recommendation ----------------
@lru_cache(maxsize=1)
def _crop_assets():
    paths = {
        "model": MODEL_DIR / "crop_model.joblib",
        "encoder": MODEL_DIR / "label_encoder.joblib",
        "features": MODEL_DIR / "features.joblib",
    }
    if not all(p.exists() for p in paths.values()):
        return None
    return {key: joblib.load(path) for key, path in paths.items()}


def predict_crop(values: dict, top_n: int = 3) -> list[tuple[str, float]]:
    """Returns the top crops as (name, probability), best first."""
    assets = _crop_assets()
    if assets is None:
        raise FileNotFoundError("crop model files not found in ml_models")

    features = list(assets["features"])
    row = pd.DataFrame([[values[f] for f in features]], columns=features)
    probs = assets["model"].predict_proba(row)[0]
    names = assets["encoder"].inverse_transform(assets["model"].classes_)

    order = probs.argsort()[::-1][:top_n]
    return [(str(names[i]), float(probs[i])) for i in order]


# ---------------- Disease detection ----------------
_MEAN = np.array([0.485, 0.456, 0.406], dtype=np.float32)
_STD = np.array([0.229, 0.224, 0.225], dtype=np.float32)


@lru_cache(maxsize=1)
def _disease_assets():
    model_path = MODEL_DIR / "disease_model.onnx"
    names_path = MODEL_DIR / "class_names.json"
    if not (model_path.exists() and names_path.exists()):
        return None
    import onnxruntime as ort

    session = ort.InferenceSession(
        str(model_path), providers=["CPUExecutionProvider"]
    )
    names = json.loads(names_path.read_text(encoding="utf-8"))
    return session, names


def predict_disease_top(image_bytes: bytes, top_n: int = 3) -> list[tuple[str, float]]:
    """Returns the top classes as (raw_class_name, probability), best first."""
    assets = _disease_assets()
    if assets is None:
        raise FileNotFoundError("disease model files not found in ml_models")
    session, names = assets

    img = Image.open(io.BytesIO(image_bytes)).convert("RGB").resize((224, 224))
    arr = (np.asarray(img, dtype=np.float32) / 255.0 - _MEAN) / _STD
    arr = arr.transpose(2, 0, 1)[None, ...].astype(np.float32)

    logits = session.run(None, {"input": arr})[0][0]
    exp = np.exp(logits - logits.max())
    probs = exp / exp.sum()

    order = probs.argsort()[::-1][:top_n]
    return [(names[i], float(probs[i])) for i in order]


def predict_disease(image_bytes: bytes) -> tuple[Optional[str], Optional[float]]:
    """Used when a disease report is uploaded. Returns (class_name, confidence)."""
    try:
        best_name, best_conf = predict_disease_top(image_bytes, top_n=1)[0]
        return best_name, round(best_conf, 4)
    except (FileNotFoundError, ImportError):
        return None, None