import datetime as dt
from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field


# ---------- Auth ----------
class UserCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=6, max_length=72)


class UserOut(BaseModel):
    id: int
    name: str
    email: EmailStr
    role: str
    is_active: bool

    model_config = ConfigDict(from_attributes=True)


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str


# ---------- Crops ----------
class CropCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    category: str = Field(min_length=2, max_length=50)
    season: str = Field(min_length=2, max_length=50)


class CropUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=100)
    category: Optional[str] = Field(default=None, min_length=2, max_length=50)
    season: Optional[str] = Field(default=None, min_length=2, max_length=50)


class CropOut(BaseModel):
    id: int
    name: str
    category: str
    season: str

    model_config = ConfigDict(from_attributes=True)


# ---------- Farms ----------
class FarmCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    location: str = Field(min_length=2, max_length=200)
    size: float = Field(gt=0)


class FarmUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=100)
    location: Optional[str] = Field(default=None, min_length=2, max_length=200)
    size: Optional[float] = Field(default=None, gt=0)


class FarmOut(BaseModel):
    id: int
    owner_id: int
    name: str
    location: str
    size: float
    created_at: dt.datetime

    model_config = ConfigDict(from_attributes=True)


# ---------- Fields ----------
class FieldCreate(BaseModel):
    name: str = Field(default="Field", min_length=1, max_length=100)
    crop_id: Optional[int] = None
    planting_date: Optional[dt.date] = None
    area: float = Field(gt=0)


class FieldUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=100)
    crop_id: Optional[int] = None
    planting_date: Optional[dt.date] = None
    area: Optional[float] = Field(default=None, gt=0)


class FieldOut(BaseModel):
    id: int
    farm_id: int
    name: str
    crop_id: Optional[int]
    planting_date: Optional[dt.date]
    area: float
    crop: Optional[CropOut] = None

    model_config = ConfigDict(from_attributes=True)
    # ---------- Users (admin) ----------
class RoleUpdate(BaseModel):
    role: Literal["farmer", "manager", "officer", "worker", "admin"]


class ActiveUpdate(BaseModel):
    is_active: bool


# ---------- Schedules ----------
class ScheduleCreate(BaseModel):
    type: Literal["irrigation", "fertilizer"]
    date: dt.date


class ScheduleUpdate(BaseModel):
    type: Optional[Literal["irrigation", "fertilizer"]] = None
    date: Optional[dt.date] = None
    status: Optional[Literal["pending", "done", "skipped"]] = None


class ScheduleOut(BaseModel):
    id: int
    field_id: int
    type: str
    date: dt.date
    status: str

    model_config = ConfigDict(from_attributes=True)


# ---------- Tasks ----------
class TaskCreate(BaseModel):
    assigned_to: int
    field_id: int
    description: str = Field(min_length=3, max_length=1000)
    due_date: dt.date


class TaskStatusUpdate(BaseModel):
    status: Literal["pending", "in_progress", "done"]


class TaskOut(BaseModel):
    id: int
    assigned_to: int
    assigned_by: Optional[int]
    field_id: int
    description: str
    due_date: dt.date
    status: str

    model_config = ConfigDict(from_attributes=True)


# ---------- Notifications ----------
class NotificationOut(BaseModel):
    id: int
    message: str
    is_read: bool
    created_at: dt.datetime

    model_config = ConfigDict(from_attributes=True)
    # ---------- Equipment ----------
EquipmentStatus = Literal["available", "in_use", "maintenance"]


class EquipmentCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    status: EquipmentStatus = "available"


class EquipmentUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=100)
    status: Optional[EquipmentStatus] = None


class EquipmentStatusUpdate(BaseModel):
    status: EquipmentStatus


class EquipmentOut(BaseModel):
    id: int
    name: str
    status: str
    last_used: Optional[dt.datetime]

    model_config = ConfigDict(from_attributes=True)


# ---------- Production ----------
class ProductionCreate(BaseModel):
    yield_amount: float = Field(ge=0)
    cost: float = Field(ge=0)
    season: str = Field(min_length=2, max_length=50)


class ProductionUpdate(BaseModel):
    yield_amount: Optional[float] = Field(default=None, ge=0)
    cost: Optional[float] = Field(default=None, ge=0)
    season: Optional[str] = Field(default=None, min_length=2, max_length=50)


class ProductionOut(BaseModel):
    id: int
    field_id: int
    yield_amount: float
    cost: float
    season: str

    model_config = ConfigDict(from_attributes=True)


class SeasonSummary(BaseModel):
    season: str
    total_yield: float
    total_cost: float
    records: int


# ---------- Disease reports ----------
class DiseaseReportOut(BaseModel):
    id: int
    field_id: int
    uploaded_by: int
    image_path: str
    predicted_disease: Optional[str]
    confidence: Optional[float]
    officer_id: Optional[int]
    officer_recommendation: Optional[str]
    status: str
    created_at: dt.datetime

    model_config = ConfigDict(from_attributes=True)


class ReviewIn(BaseModel):
    recommendation: str = Field(min_length=3, max_length=2000)
    status: Literal["reviewed", "resolved"] = "reviewed"


# ---------- Advisories ----------
class AdvisoryCreate(BaseModel):
    title: str = Field(min_length=3, max_length=200)
    content: str = Field(min_length=3, max_length=5000)


class AdvisoryUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=3, max_length=200)
    content: Optional[str] = Field(default=None, min_length=3, max_length=5000)


class AdvisoryOut(BaseModel):
    id: int
    officer_id: int
    title: str
    content: str
    created_at: dt.datetime

    model_config = ConfigDict(from_attributes=True)
    # ---------- ML: crop recommendation ----------
class CropPredictIn(BaseModel):
    N: float = Field(ge=0, le=200, description="Nitrogen in soil")
    P: float = Field(ge=0, le=200, description="Phosphorus in soil")
    K: float = Field(ge=0, le=250, description="Potassium in soil")
    temperature: float = Field(ge=-10, le=60, description="Celsius")
    humidity: float = Field(ge=0, le=100, description="Percent")
    ph: float = Field(ge=0, le=14)
    rainfall: float = Field(ge=0, le=500, description="mm")


class CropChoice(BaseModel):
    crop: str
    confidence: float


class CropPredictOut(BaseModel):
    recommended_crop: str
    confidence: float
    alternatives: list[CropChoice]
    # ---------- ML: disease detection ----------
class DiseaseChoice(BaseModel):
    plant: str
    condition: str
    confidence: float


class DiseasePredictOut(BaseModel):
    plant: str
    condition: str
    is_healthy: bool
    confidence: float
    advice: str
    low_confidence: bool
    alternatives: list[DiseaseChoice]
    # ---------- Admin: create a user with any role ----------
class AdminUserCreate(UserCreate):
    role: Literal["farmer", "manager", "officer", "worker", "admin"] = "farmer"