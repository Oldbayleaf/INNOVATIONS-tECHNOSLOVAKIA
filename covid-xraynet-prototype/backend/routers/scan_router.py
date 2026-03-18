"""
Scan router — the most critical endpoint. Submit X-ray, get full analysis.
"""
import uuid
from datetime import datetime
from pathlib import Path
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from database import get_db
from models import User, Patient, Scan, Appointment
from schemas import RadiologistReviewRequest
from dependencies import get_current_user
from services.mock_ml import model as covid_model
from services.risk_engine import compute_risk_score
from services.allocator import allocate_doctor
from services.notifier import send_appointment_notification

router = APIRouter(tags=["Scans"])

# Simple in-memory cache for scan results
_scan_cache = {}


def _get_patient_age(patient: Patient) -> int:
    """Calculate patient age from date of birth."""
    if not patient.date_of_birth:
        return 30  # default age
    today = datetime.utcnow().date()
    born = patient.date_of_birth
    return today.year - born.year - ((today.month, today.day) < (born.month, born.day))


@router.post("/scans/submit")
async def submit_scan(
    file: UploadFile = File(...),
    spo2: float = Form(None),
    symptom_onset_days: int = Form(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    The main flow:
    1. Accept image
    2. Run MockCOVIDModel.predict()
    3. Generate heatmap
    4. Compute risk score
    5. Allocate doctor
    6. Create Scan + Appointment records
    7. Print notifications
    8. Return full result
    """
    if current_user.role != "patient":
        raise HTTPException(status_code=403, detail="Only patients can submit scans")

    patient = db.query(Patient).filter(Patient.user_id == current_user.id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient profile not found")

    if not patient.profile_complete:
        raise HTTPException(
            status_code=400,
            detail="Please complete your profile before submitting a scan",
        )

    # 1. Save uploaded image
    file_ext = Path(file.filename).suffix if file.filename else ".jpg"
    image_id = str(uuid.uuid4())
    image_filename = f"{image_id}{file_ext}"
    image_path = Path("uploads/xrays") / image_filename
    image_path.parent.mkdir(parents=True, exist_ok=True)

    with open(image_path, "wb") as f:
        content = await file.read()
        f.write(content)

    # 2. Run mock ML prediction
    prediction = covid_model.predict(str(image_path))

    # 3. Generate heatmap
    heatmap_filename = f"{image_id}_heatmap.jpg"
    heatmap_path = Path("uploads/heatmaps") / heatmap_filename
    heatmap_path.parent.mkdir(parents=True, exist_ok=True)
    covid_model.generate_heatmap(str(image_path), str(heatmap_path),
                                  prediction["abnormality_probability"])

    # 4. Compute risk score
    age = _get_patient_age(patient)
    conditions = [c.condition_name for c in patient.conditions]
    risk_result = compute_risk_score(
        abnormality_probability=prediction["abnormality_probability"],
        age=age,
        conditions=conditions,
        spo2=spo2,
    )

    # 5. Allocate doctor
    allocation = allocate_doctor(
        patient_city=patient.city or "Mumbai",
        prediction_label=prediction["prediction_label"],
        urgency_tier=risk_result["urgency_tier"],
        db=db,
    )

    # 6. Create Scan record
    scan = Scan(
        patient_id=patient.id,
        original_image_path=str(image_path),
        heatmap_image_path=str(heatmap_path),
        abnormality_probability=prediction["abnormality_probability"],
        normal_probability=prediction["normal_probability"],
        prediction_label=prediction["prediction_label"],
        confidence_score=prediction["confidence_score"],
        risk_score=risk_result["risk_score"],
        urgency_tier=risk_result["urgency_tier"],
        spo2_at_scan=spo2,
        symptom_onset_days=symptom_onset_days,
        model_version=prediction["model_version"],
        status="completed",
    )
    db.add(scan)
    db.flush()

    # Create Appointment record
    appointment = None
    if allocation.get("doctor_id"):
        appointment = Appointment(
            scan_id=scan.id,
            patient_id=patient.id,
            doctor_id=allocation["doctor_id"],
            clinic_id=allocation.get("clinic_id"),
            scheduled_at=allocation["scheduled_at"],
            urgency_tier=risk_result["urgency_tier"],
            allocation_reason=allocation["allocation_reason"],
            distance_km=allocation["distance_km"],
        )
        db.add(appointment)
        db.flush()

    db.commit()
    db.refresh(scan)

    # 7. Print notifications to console
    send_appointment_notification(
        patient_name=patient.full_name or "Patient",
        patient_phone=patient.phone or "N/A",
        patient_email=current_user.email,
        result_label=prediction["prediction_label"],
        covid_prob=prediction["abnormality_probability"],
        urgency=risk_result["urgency_tier"],
        doctor_name=allocation["doctor_name"],
        clinic_name=allocation["clinic_name"],
        clinic_address=allocation.get("clinic_address", ""),
        scheduled_at=allocation["scheduled_at"],
    )

    # Cache the result
    result = {
        "scan": {
            "id": scan.id,
            "patient_id": scan.patient_id,
            "abnormality_probability": scan.abnormality_probability,
            "normal_probability": scan.normal_probability,
            "prediction_label": scan.prediction_label,
            "confidence_score": scan.confidence_score,
            "risk_score": scan.risk_score,
            "urgency_tier": scan.urgency_tier,
            "spo2_at_scan": scan.spo2_at_scan,
            "symptom_onset_days": scan.symptom_onset_days,
            "model_version": scan.model_version,
            "status": scan.status,
            "original_image_path": scan.original_image_path,
            "heatmap_image_path": scan.heatmap_image_path,
            "created_at": str(scan.created_at),
        },
        "risk_factors": risk_result["factors"],
        "appointment": None,
    }

    if appointment:
        result["appointment"] = {
            "id": appointment.id,
            "doctor_name": allocation["doctor_name"],
            "doctor_id": allocation["doctor_id"],
            "clinic_name": allocation["clinic_name"],
            "clinic_address": allocation.get("clinic_address", ""),
            "clinic_city": allocation.get("clinic_city", ""),
            "scheduled_at": str(appointment.scheduled_at),
            "distance_km": allocation["distance_km"],
            "urgency_tier": appointment.urgency_tier,
            "allocation_reason": appointment.allocation_reason,
        }

    _scan_cache[scan.id] = result
    return result


@router.get("/scans/{scan_id}/result")
def get_scan_result(scan_id: str,
                    current_user: User = Depends(get_current_user),
                    db: Session = Depends(get_db)):
    """Get full scan result with appointment details."""
    # Check cache first
    if scan_id in _scan_cache:
        return _scan_cache[scan_id]

    scan = db.query(Scan).filter(Scan.id == scan_id).first()
    if not scan:
        raise HTTPException(status_code=404, detail="Scan not found")

    # Build result
    result = {
        "scan": {
            "id": scan.id,
            "patient_id": scan.patient_id,
            "abnormality_probability": scan.abnormality_probability,
            "normal_probability": scan.normal_probability,
            "prediction_label": scan.prediction_label,
            "confidence_score": scan.confidence_score,
            "risk_score": scan.risk_score,
            "urgency_tier": scan.urgency_tier,
            "spo2_at_scan": scan.spo2_at_scan,
            "symptom_onset_days": scan.symptom_onset_days,
            "model_version": scan.model_version,
            "status": scan.status,
            "radiologist_reviewed": scan.radiologist_reviewed,
            "radiologist_notes": scan.radiologist_notes,
            "original_image_path": scan.original_image_path,
            "heatmap_image_path": scan.heatmap_image_path,
            "created_at": str(scan.created_at),
        },
        "risk_factors": None,
        "appointment": None,
    }

    # Recompute risk factors
    patient = scan.patient
    if patient:
        age = _get_patient_age(patient)
        conditions = [c.condition_name for c in patient.conditions]
        risk_result = compute_risk_score(
            abnormality_probability=scan.abnormality_probability or 0,
            age=age,
            conditions=conditions,
            spo2=scan.spo2_at_scan,
        )
        result["risk_factors"] = risk_result["factors"]

    # Get appointment
    appointment = scan.appointment
    if appointment:
        doctor = appointment.doctor
        clinic = appointment.clinic
        result["appointment"] = {
            "id": appointment.id,
            "doctor_name": doctor.full_name if doctor else "Unknown",
            "doctor_id": appointment.doctor_id,
            "doctor_specialization": doctor.specialization if doctor else None,
            "clinic_name": clinic.name if clinic else "Unknown",
            "clinic_address": clinic.address if clinic else "",
            "clinic_city": clinic.city if clinic else "",
            "scheduled_at": str(appointment.scheduled_at),
            "distance_km": appointment.distance_km,
            "urgency_tier": appointment.urgency_tier,
            "allocation_reason": appointment.allocation_reason,
            "status": appointment.status,
        }

    return result


@router.get("/scans/mine")
def get_my_scans(current_user: User = Depends(get_current_user),
                 db: Session = Depends(get_db)):
    """Get the current patient's scan history."""
    patient = db.query(Patient).filter(Patient.user_id == current_user.id).first()
    if not patient:
        return []

    scans = db.query(Scan).filter(
        Scan.patient_id == patient.id
    ).order_by(Scan.created_at.desc()).all()

    return [
        {
            "id": s.id,
            "abnormality_probability": s.abnormality_probability,
            "normal_probability": s.normal_probability,
            "prediction_label": s.prediction_label,
            "confidence_score": s.confidence_score,
            "risk_score": s.risk_score,
            "urgency_tier": s.urgency_tier,
            "status": s.status,
            "radiologist_reviewed": s.radiologist_reviewed,
            "created_at": str(s.created_at),
        }
        for s in scans
    ]


@router.get("/scans/{scan_id}/heatmap")
def get_heatmap(scan_id: str, db: Session = Depends(get_db)):
    """Serve the heatmap image file."""
    scan = db.query(Scan).filter(Scan.id == scan_id).first()
    if not scan or not scan.heatmap_image_path:
        raise HTTPException(status_code=404, detail="Heatmap not found")

    file_path = Path(scan.heatmap_image_path)
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="Heatmap file not found")

    return FileResponse(str(file_path), media_type="image/jpeg")


@router.get("/scans/{scan_id}/original")
def get_original(scan_id: str, db: Session = Depends(get_db)):
    """Serve the original X-ray image file."""
    scan = db.query(Scan).filter(Scan.id == scan_id).first()
    if not scan or not scan.original_image_path:
        raise HTTPException(status_code=404, detail="Original image not found")

    file_path = Path(scan.original_image_path)
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="Image file not found")

    return FileResponse(str(file_path), media_type="image/jpeg")


@router.put("/scans/{scan_id}/radiologist-review")
def radiologist_review(scan_id: str, req: RadiologistReviewRequest,
                       current_user: User = Depends(get_current_user),
                       db: Session = Depends(get_db)):
    """Add radiologist review notes to a scan."""
    if current_user.role not in ("radiologist", "admin"):
        raise HTTPException(status_code=403, detail="Only radiologists can review scans")

    scan = db.query(Scan).filter(Scan.id == scan_id).first()
    if not scan:
        raise HTTPException(status_code=404, detail="Scan not found")

    scan.radiologist_reviewed = True
    scan.radiologist_notes = req.notes
    db.commit()

    return {"message": "Review saved", "scan_id": scan.id}


@router.get("/scans/unreviewed")
def get_unreviewed_scans(current_user: User = Depends(get_current_user),
                         db: Session = Depends(get_db)):
    """Get all unreviewed scans for radiologists, sorted by risk score descending."""
    if current_user.role not in ("radiologist", "admin"):
        raise HTTPException(status_code=403, detail="Access denied")

    scans = db.query(Scan).filter(
        Scan.radiologist_reviewed == False,
        Scan.status == "completed",
    ).order_by(Scan.risk_score.desc()).all()

    results = []
    for s in scans:
        patient = s.patient
        patient_info = {}
        if patient:
            age = _get_patient_age(patient)
            patient_info = {
                "patient_name": patient.full_name,
                "patient_age": age,
                "patient_sex": patient.sex,
            }

        results.append({
            "id": s.id,
            "abnormality_probability": s.abnormality_probability,
            "normal_probability": s.normal_probability,
            "prediction_label": s.prediction_label,
            "risk_score": s.risk_score,
            "urgency_tier": s.urgency_tier,
            "status": s.status,
            "created_at": str(s.created_at),
            **patient_info,
        })

    return results
