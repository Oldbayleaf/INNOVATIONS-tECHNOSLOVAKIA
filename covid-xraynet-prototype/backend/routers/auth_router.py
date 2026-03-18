"""
Authentication router — register, login, and retrieve current user.
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
from models import User, Patient, Doctor
from schemas import RegisterRequest, LoginRequest, TokenResponse
from auth import hash_password, verify_password, create_access_token
from dependencies import get_current_user

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register")
def register(req: RegisterRequest, db: Session = Depends(get_db)):
    """Create a new user with role-specific profile skeleton."""
    # Check if email already exists
    existing = db.query(User).filter(User.email == req.email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered",
        )

    # Validate role
    valid_roles = ["patient", "doctor", "radiologist", "admin"]
    if req.role not in valid_roles:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid role. Must be one of: {', '.join(valid_roles)}",
        )

    # Create user
    user = User(
        email=req.email,
        password_hash=hash_password(req.password),
        role=req.role,
    )
    db.add(user)
    db.flush()

    # Create role-specific profile
    if req.role == "patient":
        patient = Patient(
            user_id=user.id,
            full_name=req.full_name,
            sex=req.sex,
            profile_complete=False,
        )
        if req.date_of_birth:
            from datetime import datetime
            try:
                patient.date_of_birth = datetime.strptime(req.date_of_birth, "%Y-%m-%d").date()
            except ValueError:
                pass
        db.add(patient)

    elif req.role == "doctor":
        doctor = Doctor(
            user_id=user.id,
            full_name=req.full_name or "Dr. New",
            specialization=req.specialization or "general_physician",
            clinic_id=req.clinic_id,
        )
        db.add(doctor)

    db.commit()
    db.refresh(user)

    # Generate token
    token = create_access_token(data={"sub": user.id, "role": user.role})

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "email": user.email,
            "role": user.role,
            "is_active": user.is_active,
        }
    }


@router.post("/login")
def login(req: LoginRequest, db: Session = Depends(get_db)):
    """Authenticate user and return JWT token."""
    user = db.query(User).filter(User.email == req.email).first()
    if not user or not verify_password(req.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is deactivated",
        )

    token = create_access_token(data={"sub": user.id, "role": user.role})

    # Get profile info based on role
    profile_info = {}
    if user.role == "patient" and user.patient:
        profile_info = {
            "patient_id": user.patient.id,
            "full_name": user.patient.full_name,
            "profile_complete": user.patient.profile_complete,
        }
    elif user.role == "doctor" and user.doctor:
        profile_info = {
            "doctor_id": user.doctor.id,
            "full_name": user.doctor.full_name,
            "specialization": user.doctor.specialization,
        }

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "email": user.email,
            "role": user.role,
            "is_active": user.is_active,
            **profile_info,
        }
    }


@router.get("/me")
def get_me(current_user: User = Depends(get_current_user),
           db: Session = Depends(get_db)):
    """Return current user info."""
    profile_info = {}
    if current_user.role == "patient" and current_user.patient:
        profile_info = {
            "patient_id": current_user.patient.id,
            "full_name": current_user.patient.full_name,
            "profile_complete": current_user.patient.profile_complete,
        }
    elif current_user.role == "doctor" and current_user.doctor:
        profile_info = {
            "doctor_id": current_user.doctor.id,
            "full_name": current_user.doctor.full_name,
            "specialization": current_user.doctor.specialization,
        }

    return {
        "id": current_user.id,
        "email": current_user.email,
        "role": current_user.role,
        "is_active": current_user.is_active,
        **profile_info,
    }
