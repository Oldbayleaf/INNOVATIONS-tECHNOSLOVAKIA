"""
Doctor router — list doctors, toggle availability.
"""
from datetime import date
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import User, Doctor, Appointment
from dependencies import get_current_user

router = APIRouter(tags=["Doctors"])


@router.get("/doctors")
def list_doctors(current_user: User = Depends(get_current_user),
                 db: Session = Depends(get_db)):
    doctors = db.query(Doctor).all()
    results = []
    for d in doctors:
        today_count = db.query(Appointment).filter(
            Appointment.doctor_id == d.id,
            Appointment.status.in_(["scheduled", "confirmed", "completed"]),
        ).count()
        clinic = d.clinic
        results.append({
            "id": d.id, "user_id": d.user_id, "full_name": d.full_name,
            "specialization": d.specialization, "phone": d.phone,
            "available": d.available, "max_daily_appointments": d.max_daily_appointments,
            "clinic_name": clinic.name if clinic else None,
            "clinic_city": clinic.city if clinic else None,
            "today_count": today_count,
        })
    return results


@router.get("/doctors/{doctor_id}")
def get_doctor(doctor_id: str, current_user: User = Depends(get_current_user),
               db: Session = Depends(get_db)):
    doctor = db.query(Doctor).filter(Doctor.id == doctor_id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
    today_count = db.query(Appointment).filter(
        Appointment.doctor_id == doctor.id,
        Appointment.status.in_(["scheduled", "confirmed", "completed"]),
    ).count()
    clinic = doctor.clinic
    return {
        "id": doctor.id, "user_id": doctor.user_id, "full_name": doctor.full_name,
        "specialization": doctor.specialization, "phone": doctor.phone,
        "available": doctor.available, "max_daily_appointments": doctor.max_daily_appointments,
        "clinic_name": clinic.name if clinic else None,
        "clinic_city": clinic.city if clinic else None,
        "clinic_address": clinic.address if clinic else None,
        "today_count": today_count,
    }


@router.put("/doctors/{doctor_id}/availability")
def toggle_availability(doctor_id: str, current_user: User = Depends(get_current_user),
                        db: Session = Depends(get_db)):
    if current_user.role not in ("doctor", "admin"):
        raise HTTPException(status_code=403, detail="Access denied")
    doctor = db.query(Doctor).filter(Doctor.id == doctor_id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
    doctor.available = not doctor.available
    db.commit()
    return {"id": doctor.id, "available": doctor.available}
