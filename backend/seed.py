from app.database import SessionLocal
from app.models import Crop

crops = [
    ("Rice", "cereal", "Kharif"),
    ("Wheat", "cereal", "Rabi"),
    ("Maize", "cereal", "Kharif"),
    ("Potato", "vegetable", "Rabi"),
    ("Tomato", "vegetable", "Rabi"),
    ("Jute", "fibre", "Kharif"),
]

db = SessionLocal()
for name, cat, season in crops:
    if not db.query(Crop).filter_by(name=name).first():
        db.add(Crop(name=name, category=cat, season=season))
db.commit()
db.close()
print("Seeded crops")
