# Farm Management System

A role-based web application for managing farms, with machine learning for
crop recommendation and plant disease detection.

## Roles and features
- **Farmer:** farms and fields, schedules, crop recommendation, disease photo check, officer replies, advisories
- **Farm manager:** assign tasks, irrigation/fertilizer schedules, equipment, production records with charts and CSV export
- **Agricultural officer:** review disease reports, write recommendations, publish advisories
- **Field worker:** task list, equipment status, report a problem with a photo
- **Admin:** manage users and roles, crop catalogue, system overview charts

## Tech stack
- Frontend: React, Vite, Tailwind CSS, Recharts
- Backend: FastAPI, SQLAlchemy, PostgreSQL, JWT authentication with role-based access
- ML: scikit-learn Random Forest (crop recommendation), MobileNetV2 exported to ONNX (disease detection, 38 classes, PlantVillage)

## Run locally
**Backend**
1. `cd backend`, create and activate a virtual environment, then `pip install -r requirements.txt`
2. Copy `.env.example` to `.env` and fill in `DATABASE_URL` and `SECRET_KEY`
3. `python seed.py` (adds sample crops), then `python create_admin.py`
4. `uvicorn app.main:app --reload` (API docs at http://127.0.0.1:8000/docs)

**Frontend**
1. `cd frontend`, then `npm install`
2. Copy `.env.example` to `.env`
3. `npm run dev` (opens at http://localhost:5173)

## Environment variables
| Variable | Where | Purpose |
|---|---|---|
| DATABASE_URL | backend | PostgreSQL connection string |
| SECRET_KEY | backend | Signs login tokens (long random string) |
| CORS_ORIGINS | backend | Website addresses allowed to call the API |
| VITE_API_URL | frontend | Address of the backend API |

## Machine learning files
`backend/app/ml_models/` holds `crop_model.joblib`, `label_encoder.joblib`,
`features.joblib`, `disease_model.onnx` and `class_names.json`.

## Limitations
- The disease model was trained on PlantVillage (lab-style photos), so field photos can be less accurate. Officers review reports for this reason.
- Uploaded photos are stored on the server disk. On free hosting these are lost when the server restarts.