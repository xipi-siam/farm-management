from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app import models  # noqa: F401
from app.config import settings
from app.database import Base, engine
from app.paths import UPLOAD_ROOT
from app.routers import (
    advisories, auth, crops, disease, equipment, farms, fields,
    notifications, predict, production, schedules, tasks, users,
)

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Farm Management System")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(crops.router)
app.include_router(farms.router)
app.include_router(fields.router)
app.include_router(schedules.router)
app.include_router(tasks.router)
app.include_router(notifications.router)
app.include_router(equipment.router)
app.include_router(production.router)
app.include_router(disease.router)
app.include_router(advisories.router)
app.include_router(predict.router)

# Uploaded images are served at /uploads/<image_path>
app.mount("/uploads", StaticFiles(directory=UPLOAD_ROOT), name="uploads")


@app.get("/")
def root():
    return {"message": "Farm Management API is running"}