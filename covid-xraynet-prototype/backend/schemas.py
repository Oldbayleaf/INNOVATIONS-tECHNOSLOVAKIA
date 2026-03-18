"""
All Pydantic schemas for request/response validation.
"""
from pydantic import BaseModel, EmailStr
from datetime import date, datetime
from typing import Optional


# ─── Auth ───────────────────────────────────────────────────────────────────

class RegisterRequest(BaseModel):
    email: str
    password: str
    role: str  # patient/doctor/radiologist/admin
    full_name: Optional[str] = None
    specialization: Optional[str] = None
    clinic_id: Optional[str] = None
    date_of_birth: Optional[str] = None
    sex: Optional[str] = None


class LoginRequest(BaseModel):
    email: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict


class UserOut(BaseModel):
    id: str
    email: str
    role: str
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


# ─── Patient ────────────────────────────────────────────────────────────────

class ProfileRequest(BaseModel):
    full_name: str
    date_of_birth: str  # YYYY-MM-DD
    sex: str
    blood_group: str
    phone: Optional[str] = None
    city: str
    state: Optional[str] = None
    vaccination_status: Optional[str] = None
    vaccine_type: Optional[str] = None
    previous_respiratory_disease: Optional[bool] = False
    previous_disease_date: Optional[str] = None
    current_medications: Optional[str] = None
    emergency_contact: Optional[str] = None


class ConditionRequest(BaseModel):
    condition_name: str
    severity: Optional[str] = None
    diagnosed_date: Optional[str] = None
    notes: Optional[str] = None


class PatientOut(BaseModel):
    id: str
    user_id: str
    full_name: Optional[str] = None
    date_of_birth: Optional[date] = None
    sex: Optional[str] = None
    blood_group: Optional[str] = None
    phone: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    vaccination_status: Optional[str] = None
    vaccine_type: Optional[str] = None
    previous_respiratory_disease: Optional[bool] = False
    previous_disease_date: Optional[date] = None
    current_medications: Optional[str] = None
    emergency_contact: Optional[str] = None
    profile_complete: bool = False
    conditions: list = []
    email: Optional[str] = None

    class Config:
        from_attributes = True


class ConditionOut(BaseModel):
    id: str
    condition_name: str
    severity: Optional[str] = None
    diagnosed_date: Optional[date] = None
    notes: Optional[str] = None

    class Config:
        from_attributes = True


# ─── Scan ───────────────────────────────────────────────────────────────────

class ScanOut(BaseModel):
    id: str
    patient_id: str
    original_image_path: Optional[str] = None
    heatmap_image_path: Optional[str] = None
    abnormality_probability: Optional[float] = None
    normal_probability: Optional[float] = None
    prediction_label: Optional[str] = None
    confidence_score: Optional[float] = None
    risk_score: Optional[float] = None
    urgency_tier: Optional[str] = None
    spo2_at_scan: Optional[float] = None
    symptom_onset_days: Optional[int] = None
    model_version: Optional[str] = None
    status: str = "processing"
    radiologist_reviewed: bool = False
    radiologist_notes: Optional[str] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class RadiologistReviewRequest(BaseModel):
    notes: str


# ─── Appointment ────────────────────────────────────────────────────────────

class AppointmentOut(BaseModel):
    id: str
    scan_id: Optional[str] = None
    patient_id: str
    doctor_id: str
    clinic_id: Optional[str] = None
    scheduled_at: datetime
    duration_minutes: int = 30
    urgency_tier: Optional[str] = None
    status: str = "scheduled"
    allocation_reason: Optional[str] = None
    distance_km: Optional[float] = None
    created_at: Optional[datetime] = None
    doctor_name: Optional[str] = None
    doctor_specialization: Optional[str] = None
    clinic_name: Optional[str] = None
    clinic_address: Optional[str] = None
    clinic_city: Optional[str] = None
    patient_name: Optional[str] = None

    class Config:
        from_attributes = True


class AppointmentStatusRequest(BaseModel):
    status: str  # scheduled/confirmed/completed/cancelled/no_show


class ConsultationNoteRequest(BaseModel):
    chief_complaint: Optional[str] = None
    clinical_findings: Optional[str] = None
    diagnosis: Optional[str] = None
    treatment_plan: Optional[str] = None
    follow_up_date: Optional[str] = None
    additional_tests: Optional[str] = None


class ConsultationNoteOut(BaseModel):
    id: str
    appointment_id: str
    doctor_id: str
    chief_complaint: Optional[str] = None
    clinical_findings: Optional[str] = None
    diagnosis: Optional[str] = None
    treatment_plan: Optional[str] = None
    follow_up_date: Optional[date] = None
    additional_tests: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# ─── Medical Record ────────────────────────────────────────────────────────

class MedicalRecordOut(BaseModel):
    id: str
    patient_id: str
    file_path: str
    file_name: str
    file_type: Optional[str] = None
    record_type: Optional[str] = None
    description: Optional[str] = None
    record_date: Optional[date] = None
    uploaded_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# ─── Doctor ─────────────────────────────────────────────────────────────────

class DoctorOut(BaseModel):
    id: str
    user_id: str
    full_name: str
    specialization: str
    clinic_id: Optional[str] = None
    phone: Optional[str] = None
    available: bool = True
    max_daily_appointments: int = 20
    clinic_name: Optional[str] = None
    clinic_city: Optional[str] = None
    today_count: Optional[int] = 0

    class Config:
        from_attributes = True


# ─── Admin ──────────────────────────────────────────────────────────────────

class AdminStatsOut(BaseModel):
    total_patients: int
    scans_today: int
    abnormal_scans_today: int
    abnormality_rate: float
    urgency_breakdown: dict
    doctor_workload: list
    recent_scans: list
    trend_7day: list
