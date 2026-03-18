"""
Admin router — dashboard stats and patient listing.
"""
from datetime import datetime, date, timedelta
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from database import get_db
from models import User, Patient, Scan, Appointment, Doctor
from dependencies import get_current_user

router = APIRouter(tags=["Admin"])


@router.get("/admin/stats")
def get_admin_stats(current_user: User = Depends(get_current_user),
                    db: Session = Depends(get_db)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin only")

    today = date.today()
    today_start = datetime(today.year, today.month, today.day)
    today_end = today_start + timedelta(days=1)

    total_patients = db.query(Patient).count()
    scans_today = db.query(Scan).filter(Scan.created_at >= today_start, Scan.created_at < today_end).count()
    abnormal_today = db.query(Scan).filter(
        Scan.created_at >= today_start, Scan.created_at < today_end,
        Scan.prediction_label != "normal"
    ).count()
    abnormality_rate = (abnormal_today / scans_today * 100) if scans_today > 0 else 0.0

    # Urgency breakdown
    urgency = {"critical": 0, "urgent": 0, "routine": 0}
    for tier in ["critical", "urgent", "routine"]:
        urgency[tier] = db.query(Scan).filter(
            Scan.created_at >= today_start, Scan.created_at < today_end,
            Scan.urgency_tier == tier
        ).count()

    # Doctor workload
    doctors = db.query(Doctor).all()
    workload = []
    for d in doctors:
        count = db.query(Appointment).filter(
            Appointment.doctor_id == d.id,
            Appointment.status.in_(["scheduled", "confirmed", "completed"])
        ).count()
        workload.append({
            "doctor_name": d.full_name, "specialization": d.specialization,
            "today_count": count, "capacity": d.max_daily_appointments,
        })

    # Recent scans
    recent = db.query(Scan).order_by(Scan.created_at.desc()).limit(10).all()
    recent_list = []
    for s in recent:
        p = s.patient
        recent_list.append({
            "id": s.id, "patient_name": p.full_name if p else "Unknown",
            "prediction_label": s.prediction_label,
            "abnormality_probability": s.abnormality_probability, "risk_score": s.risk_score,
            "urgency_tier": s.urgency_tier, "created_at": str(s.created_at),
        })

    # 7-day trend
    trend = []
    for i in range(6, -1, -1):
        d = today - timedelta(days=i)
        d_start = datetime(d.year, d.month, d.day)
        d_end = d_start + timedelta(days=1)
        total = db.query(Scan).filter(Scan.created_at >= d_start, Scan.created_at < d_end).count()
        abnormal = db.query(Scan).filter(
            Scan.created_at >= d_start, Scan.created_at < d_end,
            Scan.prediction_label != "normal"
        ).count()
        trend.append({"date": str(d), "positive_count": abnormal, "total_count": total})

    active_doctors = db.query(Doctor).filter(Doctor.available == True).count()

    return {
        "total_patients": total_patients, "scans_today": scans_today,
        "abnormal_scans_today": abnormal_today, "abnormality_rate": round(abnormality_rate, 1),
        "urgency_breakdown": urgency, "doctor_workload": workload,
        "recent_scans": recent_list, "trend_7day": trend, "active_doctors": active_doctors,
    }


@router.get("/admin/patients")
def get_admin_patients(current_user: User = Depends(get_current_user),
                       db: Session = Depends(get_db)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin only")
    patients = db.query(Patient).all()
    results = []
    for p in patients:
        u = db.query(User).filter(User.id == p.user_id).first()
        scan_count = db.query(Scan).filter(Scan.patient_id == p.id).count()
        results.append({
            "id": p.id, "full_name": p.full_name, "email": u.email if u else None,
            "city": p.city, "sex": p.sex, "profile_complete": p.profile_complete,
            "scan_count": scan_count,
        })
    return results
