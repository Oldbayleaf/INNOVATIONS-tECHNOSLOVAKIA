"""
All SQLAlchemy models for COVID-XRayNet prototype.
"""
import uuid
from datetime import datetime, date
from sqlalchemy import (
    Column, String, Integer, Float, Boolean, Text, Date, DateTime,
    ForeignKey
)
from sqlalchemy.orm import relationship
from database import Base


def gen_uuid():
    return str(uuid.uuid4())


class User(Base):
    __tablename__ = "users"

    id = Column(String(36), primary_key=True, default=gen_uuid)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(20), nullable=False)  # patient/doctor/radiologist/admin
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    patient = relationship("Patient", back_populates="user", uselist=False)
    doctor = relationship("Doctor", back_populates="user", uselist=False)


class Patient(Base):
    __tablename__ = "patients"

    id = Column(String(36), primary_key=True, default=gen_uuid)
    user_id = Column(String(36), ForeignKey("users.id"), unique=True, nullable=False)
    full_name = Column(String(255), nullable=True)
    date_of_birth = Column(Date, nullable=True)
    sex = Column(String(10), nullable=True)  # male/female/other
    blood_group = Column(String(5), nullable=True)  # A+/A-/B+/B-/AB+/AB-/O+/O-
    phone = Column(String(20), nullable=True)
    city = Column(String(100), nullable=True)
    state = Column(String(100), nullable=True)
    vaccination_status = Column(String(30), nullable=True)  # unvaccinated/partial/fully_vaccinated/boosted
    vaccine_type = Column(String(100), nullable=True)
    previous_respiratory_disease = Column(Boolean, default=False)
    previous_disease_date = Column(Date, nullable=True)
    current_medications = Column(Text, nullable=True)
    emergency_contact = Column(String(255), nullable=True)
    profile_complete = Column(Boolean, default=False)

    user = relationship("User", back_populates="patient")
    conditions = relationship("PatientCondition", back_populates="patient", cascade="all, delete-orphan")
    scans = relationship("Scan", back_populates="patient")
    appointments = relationship("Appointment", back_populates="patient")
    medical_records = relationship("MedicalRecord", back_populates="patient")


class PatientCondition(Base):
    __tablename__ = "patient_conditions"

    id = Column(String(36), primary_key=True, default=gen_uuid)
    patient_id = Column(String(36), ForeignKey("patients.id"), nullable=False)
    condition_name = Column(String(100), nullable=False)
    severity = Column(String(20), nullable=True)  # mild/moderate/severe
    diagnosed_date = Column(Date, nullable=True)
    notes = Column(Text, nullable=True)

    patient = relationship("Patient", back_populates="conditions")


class Clinic(Base):
    __tablename__ = "clinics"

    id = Column(String(36), primary_key=True, default=gen_uuid)
    name = Column(String(255), nullable=False)
    address = Column(String(500), nullable=True)
    city = Column(String(100), nullable=True)
    state = Column(String(100), nullable=True)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    phone = Column(String(20), nullable=True)
    is_active = Column(Boolean, default=True)

    doctors = relationship("Doctor", back_populates="clinic")


class Doctor(Base):
    __tablename__ = "doctors"

    id = Column(String(36), primary_key=True, default=gen_uuid)
    user_id = Column(String(36), ForeignKey("users.id"), unique=True, nullable=False)
    full_name = Column(String(255), nullable=False)
    specialization = Column(String(50), nullable=False)
    clinic_id = Column(String(36), ForeignKey("clinics.id"), nullable=True)
    phone = Column(String(20), nullable=True)
    available = Column(Boolean, default=True)
    max_daily_appointments = Column(Integer, default=20)

    user = relationship("User", back_populates="doctor")
    clinic = relationship("Clinic", back_populates="doctors")
    schedules = relationship("DoctorSchedule", back_populates="doctor", cascade="all, delete-orphan")
    appointments = relationship("Appointment", back_populates="doctor")
    consultation_notes = relationship("ConsultationNote", back_populates="doctor")


class DoctorSchedule(Base):
    __tablename__ = "doctor_schedules"

    id = Column(String(36), primary_key=True, default=gen_uuid)
    doctor_id = Column(String(36), ForeignKey("doctors.id"), nullable=False)
    day_of_week = Column(Integer, nullable=False)  # 0=Monday, 6=Sunday
    start_time = Column(String(5), nullable=False)  # e.g. "09:00"
    end_time = Column(String(5), nullable=False)  # e.g. "17:00"
    slot_duration_minutes = Column(Integer, default=30)
    is_active = Column(Boolean, default=True)

    doctor = relationship("Doctor", back_populates="schedules")


class Scan(Base):
    __tablename__ = "scans"

    id = Column(String(36), primary_key=True, default=gen_uuid)
    patient_id = Column(String(36), ForeignKey("patients.id"), nullable=False)
    original_image_path = Column(String(500), nullable=True)
    heatmap_image_path = Column(String(500), nullable=True)
    abnormality_probability = Column(Float, nullable=True)
    normal_probability = Column(Float, nullable=True)
    prediction_label = Column(String(30), nullable=True)  # covid_positive/normal
    confidence_score = Column(Float, nullable=True)
    risk_score = Column(Float, nullable=True)
    urgency_tier = Column(String(20), nullable=True)  # critical/urgent/routine
    spo2_at_scan = Column(Float, nullable=True)
    symptom_onset_days = Column(Integer, nullable=True)
    model_version = Column(String(50), default="mock_v1")
    status = Column(String(20), default="processing")  # processing/completed/failed
    radiologist_reviewed = Column(Boolean, default=False)
    radiologist_notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    patient = relationship("Patient", back_populates="scans")
    appointment = relationship("Appointment", back_populates="scan", uselist=False)


class Appointment(Base):
    __tablename__ = "appointments"

    id = Column(String(36), primary_key=True, default=gen_uuid)
    scan_id = Column(String(36), ForeignKey("scans.id"), nullable=True)
    patient_id = Column(String(36), ForeignKey("patients.id"), nullable=False)
    doctor_id = Column(String(36), ForeignKey("doctors.id"), nullable=False)
    clinic_id = Column(String(36), ForeignKey("clinics.id"), nullable=True)
    scheduled_at = Column(DateTime, nullable=False)
    duration_minutes = Column(Integer, default=30)
    urgency_tier = Column(String(20), nullable=True)
    status = Column(String(20), default="scheduled")  # scheduled/confirmed/completed/cancelled/no_show
    allocation_reason = Column(Text, nullable=True)
    distance_km = Column(Float, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    scan = relationship("Scan", back_populates="appointment")
    patient = relationship("Patient", back_populates="appointments")
    doctor = relationship("Doctor", back_populates="appointments")
    clinic = relationship("Clinic")
    consultation_note = relationship("ConsultationNote", back_populates="appointment", uselist=False)


class ConsultationNote(Base):
    __tablename__ = "consultation_notes"

    id = Column(String(36), primary_key=True, default=gen_uuid)
    appointment_id = Column(String(36), ForeignKey("appointments.id"), unique=True, nullable=False)
    doctor_id = Column(String(36), ForeignKey("doctors.id"), nullable=False)
    chief_complaint = Column(Text, nullable=True)
    clinical_findings = Column(Text, nullable=True)
    diagnosis = Column(Text, nullable=True)
    treatment_plan = Column(Text, nullable=True)
    follow_up_date = Column(Date, nullable=True)
    additional_tests = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    appointment = relationship("Appointment", back_populates="consultation_note")
    doctor = relationship("Doctor", back_populates="consultation_notes")


class MedicalRecord(Base):
    __tablename__ = "medical_records"

    id = Column(String(36), primary_key=True, default=gen_uuid)
    patient_id = Column(String(36), ForeignKey("patients.id"), nullable=False)
    file_path = Column(String(500), nullable=False)
    file_name = Column(String(255), nullable=False)
    file_type = Column(String(50), nullable=True)
    record_type = Column(String(30), nullable=True)  # xray/lab_report/discharge_summary/prescription/other
    description = Column(Text, nullable=True)
    record_date = Column(Date, nullable=True)
    uploaded_at = Column(DateTime, default=datetime.utcnow)

    patient = relationship("Patient", back_populates="medical_records")
