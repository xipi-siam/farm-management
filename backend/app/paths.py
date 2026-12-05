from pathlib import Path

UPLOAD_ROOT = Path(__file__).resolve().parent.parent / "uploads"
DISEASE_DIR = UPLOAD_ROOT / "disease"

DISEASE_DIR.mkdir(parents=True, exist_ok=True)