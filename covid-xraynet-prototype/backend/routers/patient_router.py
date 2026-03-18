"""
Patient router — profile management, conditions, and medical records.
"""
import shutil
import uuid
from datetime import datetime
from pathlib import Path
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.orm import Session
from database import get_db
from models import User, Patient, PatientCondition, MedicalRecord
from schemas import ProfileRequest, ConditionRequest
from dependencies import get_current_user, require_role

router = APIRouter(tags=["Patient"])


@router.post("/patients/profile")
def save_profile(req: ProfileRequest,
                 current_user: User = Depends(get_current_user),
                 db: Session = Depends(get_db)):
    """Create or update the patient's full profile."""
    if current_user.role != "patient":
        raise HTTPException(status_code=403, detail="Only patients can update profiles")

    patient = db.query(Patient).filter(Patient.user_id == current_user.id).first()
    if not patient:
        patient = Patient(user_id=current_user.id)
        db.add(patient)

    patient.full_name = req.full_name
    patient.sex = req.sex
    patient.blood_group = req.blood_group
    patient.phone = req.phone
    patient.city = req.city
    patient.state = req.state
    patient.vaccination_status = req.vaccination_status
    patient.vaccine_type = req.vaccine_type
    patient.previous_respiratory_disease = req.previous_respiratory_disease or False
    patient.current_medications = req.current_medications
    patient.emergency_contact = req.emergency_contact

    if req.date_of_birth:
        try:
            patient.date_of_birth = datetime.strptime(req.date_of_birth, "%Y-%m-%d").date()
        except ValueError:
            raise HTTPException(status_code=400, detail="Invalid date format. Use YYYY-MM-DD")

    if req.previous_disease_date:
        try:
            patient.previous_disease_date = datetime.strptime(req.previous_disease_date, "%Y-%m-%d").date()
        except ValueError:
            pass

    # Mark profile as complete if essential fields are filled
    patient.profile_complete = all([
        patient.full_name, patient.date_of_birth, patient.sex,
        patient.blood_group, patient.city,
    ])

    db.commit()
    db.refresh(patient)

    conditions = [
        {
            "id": c.id,
            "condition_name": c.condition_name,
            "severity": c.severity,
            "diagnosed_date": str(c.diagnosed_date) if c.diagnosed_date else None,
            "notes": c.notes,
        }
        for c in patient.conditions
    ]

    return {
        "id": patient.id,
        "user_id": patient.user_id,
        "full_name": patient.full_name,
        "date_of_birth": str(patient.date_of_birth) if patient.date_of_birth else None,
        "sex": patient.sex,
        "blood_group": patient.blood_group,
        "phone": patient.phone,
        "city": patient.city,
        "state": patient.state,
        "vaccination_status": patient.vaccination_status,
        "vaccine_type": patient.vaccine_type,
        "previous_respiratory_disease": patient.previous_respiratory_disease,
        "previous_disease_date": str(patient.previous_disease_date) if patient.previous_disease_date else None,
        "current_medications": patient.current_medications,
        "emergency_contact": patient.emergency_contact,
        "profile_complete": patient.profile_complete,
        "conditions": conditions,
    }


@router.get("/patients/profile")
def get_my_profile(current_user: User = Depends(get_current_user),
                   db: Session = Depends(get_db)):
    """Get the current patient's profile."""
    if current_user.role != "patient":
        raise HTTPException(status_code=403, detail="Only patients can access this")

    patient = db.query(Patient).filter(Patient.user_id == current_user.id).first()
    if not patient:
        return {"profile_complete": False, "message": "No profile found"}

    conditions = [
        {
            "id": c.id,
            "condition_name": c.condition_name,
            "severity": c.severity,
            "diagnosed_date": str(c.diagnosed_date) if c.diagnosed_date else None,
            "notes": c.notes,
        }
        for c in patient.conditions
    ]

    return {
        "id": patient.id,
        "user_id": patient.user_id,
        "full_name": patient.full_name,
        "date_of_birth": str(patient.date_of_birth) if patient.date_of_birth else None,
        "sex": patient.sex,
        "blood_group": patient.blood_group,
        "phone": patient.phone,
        "city": patient.city,
        "state": patient.state,
        "vaccination_status": patient.vaccination_status,
        "vaccine_type": patient.vaccine_type,
        "previous_respiratory_disease": patient.previous_respiratory_disease,
        "previous_disease_date": str(patient.previous_disease_date) if patient.previous_disease_date else None,
        "current_medications": patient.current_medications,
        "emergency_contact": patient.emergency_contact,
        "profile_complete": patient.profile_complete,
        "conditions": conditions,
        "email": current_user.email,
    }


@router.post("/patients/profile/conditions")
def add_condition(req: ConditionRequest,
                  current_user: User = Depends(get_current_user),
                  db: Session = Depends(get_db)):
    """Add a medical condition to the patient's profile."""
    if current_user.role != "patient":
        raise HTTPException(status_code=403, detail="Only patients can add conditions")

    patient = db.query(Patient).filter(Patient.user_id == current_user.id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient profile not found")

    condition = PatientCondition(
        patient_id=patient.id,
        condition_name=req.condition_name,
        severity=req.severity,
    )

    if req.diagnosed_date:
        try:
            condition.diagnosed_date = datetime.strptime(req.diagnosed_date, "%Y-%m-%d").date()
        except ValueError:
            pass

    condition.notes = req.notes

    db.add(condition)
    db.commit()
    db.refresh(condition)

    return {
        "id": condition.id,
        "condition_name": condition.condition_name,
        "severity": condition.severity,
        "diagnosed_date": str(condition.diagnosed_date) if condition.diagnosed_date else None,
        "notes": condition.notes,
    }


@router.delete("/patients/profile/conditions/{condition_id}")
def remove_condition(condition_id: str,
                     current_user: User = Depends(get_current_user),
                     db: Session = Depends(get_db)):
    """Remove a condition from the patient's profile."""
    patient = db.query(Patient).filter(Patient.user_id == current_user.id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    condition = db.query(PatientCondition).filter(
        PatientCondition.id == condition_id,
        PatientCondition.patient_id == patient.id,
    ).first()

    if not condition:
        raise HTTPException(status_code=404, detail="Condition not found")

    db.delete(condition)
    db.commit()
    return {"message": "Condition removed"}


@router.get("/patients/{patient_id}/full")
def get_patient_full(patient_id: str,
                     current_user: User = Depends(get_current_user),
                     db: Session = Depends(get_db)):
    """Full patient profile for doctors/admin."""
    if current_user.role not in ("doctor", "admin", "radiologist"):
        raise HTTPException(status_code=403, detail="Access denied")

    patient = db.query(Patient).filter(Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    user = db.query(User).filter(User.id == patient.user_id).first()

    conditions = [
        {
            "id": c.id,
            "condition_name": c.condition_name,
            "severity": c.severity,
            "diagnosed_date": str(c.diagnosed_date) if c.diagnosed_date else None,
            "notes": c.notes,
        }
        for c in patient.conditions
    ]

    records = [
        {
            "id": r.id,
            "file_name": r.file_name,
            "file_type": r.file_type,
            "record_type": r.record_type,
            "description": r.description,
            "record_date": str(r.record_date) if r.record_date else None,
            "uploaded_at": str(r.uploaded_at) if r.uploaded_at else None,
            "file_path": r.file_path,
        }
        for r in patient.medical_records
    ]

    return {
        "id": patient.id,
        "user_id": patient.user_id,
        "email": user.email if user else None,
        "full_name": patient.full_name,
        "date_of_birth": str(patient.date_of_birth) if patient.date_of_birth else None,
        "sex": patient.sex,
        "blood_group": patient.blood_group,
        "phone": patient.phone,
        "city": patient.city,
        "state": patient.state,
        "vaccination_status": patient.vaccination_status,
        "vaccine_type": patient.vaccine_type,
        "previous_respiratory_disease": patient.previous_respiratory_disease,
        "previous_disease_date": str(patient.previous_disease_date) if patient.previous_disease_date else None,
        "current_medications": patient.current_medications,
        "emergency_contact": patient.emergency_contact,
        "profile_complete": patient.profile_complete,
        "conditions": conditions,
        "medical_records": records,
    }


# ─── Medical Records ───────────────────────────────────────────────────────

@router.post("/records/upload")
async def upload_record(
    file: UploadFile = File(...),
    record_type: str = Form("other"),
    description: str = Form(""),
    record_date: str = Form(""),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Upload a medical record file."""
    if current_user.role != "patient":
        raise HTTPException(status_code=403, detail="Only patients can upload records")

    patient = db.query(Patient).filter(Patient.user_id == current_user.id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient profile not found")

    # Save file
    file_ext = Path(file.filename).suffix
    filename = f"{uuid.uuid4()}{file_ext}"
    file_path = Path("uploads/records") / filename
    file_path.parent.mkdir(parents=True, exist_ok=True)

    with open(file_path, "wb") as f:
        content = await file.read()
        f.write(content)

    record = MedicalRecord(
        patient_id=patient.id,
        file_path=str(file_path),
        file_name=file.filename,
        file_type=file.content_type,
        record_type=record_type,
        description=description,
    )

    if record_date:
        try:
            record.record_date = datetime.strptime(record_date, "%Y-%m-%d").date()
        except ValueError:
            pass

    db.add(record)
    db.commit()
    db.refresh(record)

    return {
        "id": record.id,
        "file_name": record.file_name,
        "record_type": record.record_type,
        "description": record.description,
        "uploaded_at": str(record.uploaded_at),
    }


@router.get("/records/mine")
def get_my_records(current_user: User = Depends(get_current_user),
                   db: Session = Depends(get_db)):
    """Get the current patient's medical records."""
    patient = db.query(Patient).filter(Patient.user_id == current_user.id).first()
    if not patient:
        return []

    records = db.query(MedicalRecord).filter(
        MedicalRecord.patient_id == patient.id
    ).order_by(MedicalRecord.uploaded_at.desc()).all()

    return [
        {
            "id": r.id,
            "file_name": r.file_name,
            "file_type": r.file_type,
            "record_type": r.record_type,
            "description": r.description,
            "record_date": str(r.record_date) if r.record_date else None,
            "uploaded_at": str(r.uploaded_at) if r.uploaded_at else None,
            "file_path": r.file_path,
        }
        for r in records
    ]


@router.get("/records/patient/{patient_id}")
def get_patient_records(patient_id: str,
                        current_user: User = Depends(get_current_user),
                        db: Session = Depends(get_db)):
    """Get a patient's records (for doctor/admin)."""
    if current_user.role not in ("doctor", "admin", "radiologist"):
        raise HTTPException(status_code=403, detail="Access denied")

    records = db.query(MedicalRecord).filter(
        MedicalRecord.patient_id == patient_id
    ).order_by(MedicalRecord.uploaded_at.desc()).all()

    return [
        {
            "id": r.id,
            "file_name": r.file_name,
            "file_type": r.file_type,
            "record_type": r.record_type,
            "description": r.description,
            "record_date": str(r.record_date) if r.record_date else None,
            "uploaded_at": str(r.uploaded_at) if r.uploaded_at else None,
            "file_path": r.file_path,
        }
        for r in records
    ]
