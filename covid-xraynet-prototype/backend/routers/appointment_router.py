"""
Appointment router — manage appointments, consultation notes.
"""
from datetime import datetime, date
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import (User, Patient, Doctor, Appointment, ConsultationNote,
                    Scan, Clinic)
from schemas import AppointmentStatusRequest, ConsultationNoteRequest
from dependencies import get_current_user

router = APIRouter(tags=["Appointments"])


@router.get("/appointments/mine")
def get_my_appointments(current_user: User = Depends(get_current_user),
                        db: Session = Depends(get_db)):
    """Get appointments for the current patient."""
    if current_user.role != "patient":
        raise HTTPException(status_code=403, detail="Only patients can access this")

    patient = db.query(Patient).filter(Patient.user_id == current_user.id).first()
    if not patient:
        return []

    appointments = db.query(Appointment).filter(
        Appointment.patient_id == patient.id
    ).order_by(Appointment.scheduled_at.desc()).all()

    results = []
    for appt in appointments:
        doctor = appt.doctor
        clinic = appt.clinic
        scan = appt.scan
        results.append({
            "id": appt.id,
            "scan_id": appt.scan_id,
            "scheduled_at": str(appt.scheduled_at),
            "duration_minutes": appt.duration_minutes,
            "urgency_tier": appt.urgency_tier,
            "status": appt.status,
            "distance_km": appt.distance_km,
            "allocation_reason": appt.allocation_reason,
            "doctor_name": doctor.full_name if doctor else "Unknown",
            "doctor_specialization": doctor.specialization if doctor else None,
            "clinic_name": clinic.name if clinic else "Unknown",
            "clinic_address": clinic.address if clinic else "",
            "clinic_city": clinic.city if clinic else "",
            "prediction_label": scan.prediction_label if scan else None,
            "abnormality_probability": scan.abnormality_probability if scan else None,
            "risk_score": scan.risk_score if scan else None,
            "has_notes": appt.consultation_note is not None,
            "created_at": str(appt.created_at),
        })

    return results


@router.get("/appointments/doctor-queue")
def get_doctor_queue(current_user: User = Depends(get_current_user),
                     db: Session = Depends(get_db)):
    """Get today's appointment queue for the current doctor."""
    if current_user.role != "doctor":
        raise HTTPException(status_code=403, detail="Only doctors can access this")

    doctor = db.query(Doctor).filter(Doctor.user_id == current_user.id).first()
    if not doctor:
        return []

    today = date.today()
    appointments = db.query(Appointment).filter(
        Appointment.doctor_id == doctor.id,
    ).order_by(Appointment.scheduled_at.asc()).all()

    results = []
    for appt in appointments:
        patient = appt.patient
        scan = appt.scan
        conditions = []
        patient_info = {}

        if patient:
            conditions = [c.condition_name for c in patient.conditions]
            age = 0
            if patient.date_of_birth:
                today_dt = datetime.utcnow().date()
                born = patient.date_of_birth
                age = today_dt.year - born.year - (
                    (today_dt.month, today_dt.day) < (born.month, born.day)
                )

            patient_info = {
                "patient_name": patient.full_name,
                "patient_id": patient.id,
                "patient_age": age,
                "patient_sex": patient.sex,
                "patient_city": patient.city,
                "conditions": conditions,
            }

        scan_info = {}
        if scan:
            scan_info = {
                "scan_id": scan.id,
                "abnormality_probability": scan.abnormality_probability,
                "prediction_label": scan.prediction_label,
                "risk_score": scan.risk_score,
                "spo2_at_scan": scan.spo2_at_scan,
                "symptom_onset_days": scan.symptom_onset_days,
            }

        clinic = appt.clinic

        results.append({
            "id": appt.id,
            "scheduled_at": str(appt.scheduled_at),
            "urgency_tier": appt.urgency_tier,
            "status": appt.status,
            "clinic_name": clinic.name if clinic else "",
            **patient_info,
            **scan_info,
            "has_notes": appt.consultation_note is not None,
        })

    # Sort by urgency priority then time
    urgency_order = {"critical": 0, "urgent": 1, "routine": 2}
    results.sort(key=lambda x: (urgency_order.get(x.get("urgency_tier", "routine"), 3),
                                 x.get("scheduled_at", "")))

    return results


@router.get("/appointments/{appointment_id}")
def get_appointment(appointment_id: str,
                    current_user: User = Depends(get_current_user),
                    db: Session = Depends(get_db)):
    """Get appointment detail."""
    appt = db.query(Appointment).filter(Appointment.id == appointment_id).first()
    if not appt:
        raise HTTPException(status_code=404, detail="Appointment not found")

    doctor = appt.doctor
    patient = appt.patient
    clinic = appt.clinic
    scan = appt.scan

    patient_info = {}
    if patient:
        age = 0
        if patient.date_of_birth:
            today_dt = datetime.utcnow().date()
            born = patient.date_of_birth
            age = today_dt.year - born.year - (
                (today_dt.month, today_dt.day) < (born.month, born.day)
            )
        patient_info = {
            "patient_id": patient.id,
            "patient_name": patient.full_name,
            "patient_age": age,
            "patient_sex": patient.sex,
            "patient_blood_group": patient.blood_group,
            "patient_city": patient.city,
            "patient_phone": patient.phone,
            "patient_vaccination_status": patient.vaccination_status,
            "patient_vaccine_type": patient.vaccine_type,
            "patient_previous_covid": patient.previous_covid,
            "patient_previous_covid_date": str(patient.previous_covid_date) if patient.previous_covid_date else None,
            "patient_current_medications": patient.current_medications,
            "patient_emergency_contact": patient.emergency_contact,
            "conditions": [
                {"id": c.id, "condition_name": c.condition_name,
                 "severity": c.severity}
                for c in patient.conditions
            ],
        }

    scan_info = {}
    if scan:
        scan_info = {
            "scan_id": scan.id,
            "abnormality_probability": scan.abnormality_probability,
            "normal_probability": scan.normal_probability,
            "prediction_label": scan.prediction_label,
            "confidence_score": scan.confidence_score,
            "risk_score": scan.risk_score,
            "urgency_tier": scan.urgency_tier,
            "spo2_at_scan": scan.spo2_at_scan,
            "symptom_onset_days": scan.symptom_onset_days,
            "original_image_path": scan.original_image_path,
            "heatmap_image_path": scan.heatmap_image_path,
            "radiologist_reviewed": scan.radiologist_reviewed,
            "radiologist_notes": scan.radiologist_notes,
        }

    return {
        "id": appt.id,
        "scheduled_at": str(appt.scheduled_at),
        "duration_minutes": appt.duration_minutes,
        "urgency_tier": appt.urgency_tier,
        "status": appt.status,
        "allocation_reason": appt.allocation_reason,
        "distance_km": appt.distance_km,
        "doctor_name": doctor.full_name if doctor else "Unknown",
        "doctor_specialization": doctor.specialization if doctor else None,
        "clinic_name": clinic.name if clinic else "Unknown",
        "clinic_address": clinic.address if clinic else "",
        "clinic_city": clinic.city if clinic else "",
        **patient_info,
        **scan_info,
        "has_notes": appt.consultation_note is not None,
    }


@router.put("/appointments/{appointment_id}/confirm")
def confirm_appointment(appointment_id: str,
                        current_user: User = Depends(get_current_user),
                        db: Session = Depends(get_db)):
    """Doctor confirms an appointment."""
    if current_user.role not in ("doctor", "admin"):
        raise HTTPException(status_code=403, detail="Only doctors can confirm")

    appt = db.query(Appointment).filter(Appointment.id == appointment_id).first()
    if not appt:
        raise HTTPException(status_code=404, detail="Appointment not found")

    appt.status = "confirmed"
    db.commit()
    return {"message": "Appointment confirmed", "status": "confirmed"}


@router.put("/appointments/{appointment_id}/status")
def update_appointment_status(appointment_id: str,
                              req: AppointmentStatusRequest,
                              current_user: User = Depends(get_current_user),
                              db: Session = Depends(get_db)):
    """Update appointment status."""
    valid_statuses = ["scheduled", "confirmed", "completed", "cancelled", "no_show"]
    if req.status not in valid_statuses:
        raise HTTPException(status_code=400,
                            detail=f"Invalid status. Must be one of: {', '.join(valid_statuses)}")

    appt = db.query(Appointment).filter(Appointment.id == appointment_id).first()
    if not appt:
        raise HTTPException(status_code=404, detail="Appointment not found")

    appt.status = req.status
    db.commit()
    return {"message": f"Status updated to {req.status}", "status": req.status}


@router.post("/appointments/{appointment_id}/notes")
def save_notes(appointment_id: str,
               req: ConsultationNoteRequest,
               current_user: User = Depends(get_current_user),
               db: Session = Depends(get_db)):
    """Save consultation notes for an appointment."""
    if current_user.role not in ("doctor", "admin"):
        raise HTTPException(status_code=403, detail="Only doctors can add notes")

    doctor = db.query(Doctor).filter(Doctor.user_id == current_user.id).first()
    appt = db.query(Appointment).filter(Appointment.id == appointment_id).first()
    if not appt:
        raise HTTPException(status_code=404, detail="Appointment not found")

    # Check if notes already exist
    note = db.query(ConsultationNote).filter(
        ConsultationNote.appointment_id == appointment_id
    ).first()

    if note:
        # Update existing
        note.chief_complaint = req.chief_complaint
        note.clinical_findings = req.clinical_findings
        note.diagnosis = req.diagnosis
        note.treatment_plan = req.treatment_plan
        note.additional_tests = req.additional_tests
        note.updated_at = datetime.utcnow()
        if req.follow_up_date:
            try:
                note.follow_up_date = datetime.strptime(req.follow_up_date, "%Y-%m-%d").date()
            except ValueError:
                pass
    else:
        # Create new
        note = ConsultationNote(
            appointment_id=appointment_id,
            doctor_id=doctor.id if doctor else appt.doctor_id,
            chief_complaint=req.chief_complaint,
            clinical_findings=req.clinical_findings,
            diagnosis=req.diagnosis,
            treatment_plan=req.treatment_plan,
            additional_tests=req.additional_tests,
        )
        if req.follow_up_date:
            try:
                note.follow_up_date = datetime.strptime(req.follow_up_date, "%Y-%m-%d").date()
            except ValueError:
                pass
        db.add(note)

    db.commit()
    db.refresh(note)

    return {
        "id": note.id,
        "appointment_id": note.appointment_id,
        "chief_complaint": note.chief_complaint,
        "clinical_findings": note.clinical_findings,
        "diagnosis": note.diagnosis,
        "treatment_plan": note.treatment_plan,
        "additional_tests": note.additional_tests,
        "follow_up_date": str(note.follow_up_date) if note.follow_up_date else None,
        "created_at": str(note.created_at),
        "updated_at": str(note.updated_at),
    }


@router.get("/appointments/{appointment_id}/notes")
def get_notes(appointment_id: str,
              current_user: User = Depends(get_current_user),
              db: Session = Depends(get_db)):
    """Get consultation notes for an appointment."""
    note = db.query(ConsultationNote).filter(
        ConsultationNote.appointment_id == appointment_id
    ).first()

    if not note:
        return None

    return {
        "id": note.id,
        "appointment_id": note.appointment_id,
        "doctor_id": note.doctor_id,
        "chief_complaint": note.chief_complaint,
        "clinical_findings": note.clinical_findings,
        "diagnosis": note.diagnosis,
        "treatment_plan": note.treatment_plan,
        "additional_tests": note.additional_tests,
        "follow_up_date": str(note.follow_up_date) if note.follow_up_date else None,
        "created_at": str(note.created_at),
        "updated_at": str(note.updated_at),
    }
