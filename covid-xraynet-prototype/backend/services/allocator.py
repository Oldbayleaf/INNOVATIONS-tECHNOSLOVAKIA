"""
Doctor allocation algorithm with straight-line distance and slot scheduling.
"""
import math
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from models import Doctor, DoctorSchedule, Appointment, Clinic

# Hardcoded city coordinates for major Indian cities
CITY_COORDINATES = {
    "Mumbai": (19.0760, 72.8777),
    "Delhi": (28.7041, 77.1025),
    "Bangalore": (12.9716, 77.5946),
    "Pune": (18.5204, 73.8567),
    "Chennai": (13.0827, 80.2707),
    "Hyderabad": (17.3850, 78.4867),
    "Kolkata": (22.5726, 88.3639),
    "Ahmedabad": (23.0225, 72.5714),
    "Baquba": (33.7450, 44.6581),
    "Baghdad": (33.3152, 44.3661),
    "Jaipur": (26.9124, 75.7873),
    "Lucknow": (26.8467, 80.9462),
    "Surat": (21.1702, 72.8311),
    "Nagpur": (21.1458, 79.0882),
    "Indore": (22.7196, 75.8577),
    "Bhopal": (23.2599, 77.4126),
    "Patna": (25.6093, 85.1376),
    "Vadodara": (22.3072, 73.1812),
    "Chandigarh": (30.7333, 76.7794),
    "Kochi": (9.9312, 76.2673),
}


def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculate straight-line distance between two lat/lng points in km."""
    R = 6371.0  # Earth radius in km
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = (math.sin(dlat / 2) ** 2 +
         math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) *
         math.sin(dlon / 2) ** 2)
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return round(R * c, 2)


def get_specialty_for_case(prediction_label: str, urgency_tier: str) -> list:
    """Determine suitable doctor specializations based on case."""
    if prediction_label == "covid_positive":
        if urgency_tier in ("critical", "urgent"):
            return ["pulmonology", "infectious_disease"]
        else:
            return ["general_physician", "internal_medicine", "pulmonology"]
    else:
        return ["general_physician", "internal_medicine"]


def find_next_available_slot(doctor: Doctor, urgency_tier: str,
                             db: Session) -> datetime | None:
    """
    Find the next appointment slot for a doctor within the urgency window.
    - critical → search next 12 hours (today only)
    - urgent   → search next 48 hours
    - routine  → search next 7 days
    """
    now = datetime.utcnow()

    if urgency_tier == "critical":
        search_end = now + timedelta(hours=12)
    elif urgency_tier == "urgent":
        search_end = now + timedelta(hours=48)
    else:
        search_end = now + timedelta(days=7)

    # Get doctor's schedules
    schedules = db.query(DoctorSchedule).filter(
        DoctorSchedule.doctor_id == doctor.id,
        DoctorSchedule.is_active == True
    ).all()

    if not schedules:
        return None

    # Build a map of day_of_week → schedule
    schedule_map = {}
    for s in schedules:
        schedule_map[s.day_of_week] = s

    # Get existing appointments in the window
    existing = db.query(Appointment).filter(
        Appointment.doctor_id == doctor.id,
        Appointment.scheduled_at >= now,
        Appointment.scheduled_at <= search_end,
        Appointment.status.in_(["scheduled", "confirmed"])
    ).all()

    booked_slots = set()
    for appt in existing:
        booked_slots.add(appt.scheduled_at.strftime("%Y-%m-%d %H:%M"))

    # Iterate day by day through the search window
    current_date = now.date()
    end_date = search_end.date()

    while current_date <= end_date:
        day_of_week = current_date.weekday()  # 0=Monday
        schedule = schedule_map.get(day_of_week)

        if schedule:
            start_hour, start_min = map(int, schedule.start_time.split(":"))
            end_hour, end_min = map(int, schedule.end_time.split(":"))
            slot_duration = schedule.slot_duration_minutes

            slot_time = datetime(current_date.year, current_date.month,
                                current_date.day, start_hour, start_min)
            end_time = datetime(current_date.year, current_date.month,
                                current_date.day, end_hour, end_min)

            while slot_time < end_time:
                # Skip past slots and slots outside the search window
                if slot_time > now and slot_time <= search_end:
                    slot_key = slot_time.strftime("%Y-%m-%d %H:%M")
                    if slot_key not in booked_slots:
                        return slot_time

                slot_time += timedelta(minutes=slot_duration)

        current_date += timedelta(days=1)

    return None


def allocate_doctor(patient_city: str, prediction_label: str,
                    urgency_tier: str, db: Session) -> dict:
    """
    Main allocation function.
    1. Determines suitable specialties
    2. Finds available doctors with matching specialty
    3. Scores by distance (closer = better) and availability
    4. Returns allocated doctor + appointment slot details
    """
    specialties = get_specialty_for_case(prediction_label, urgency_tier)

    # Get patient coordinates
    patient_coords = CITY_COORDINATES.get(patient_city, (19.0760, 72.8777))  # Default Mumbai

    # Find matching doctors
    doctors = db.query(Doctor).filter(
        Doctor.specialization.in_(specialties),
        Doctor.available == True,
    ).all()

    if not doctors:
        # Fallback: get any available doctor
        doctors = db.query(Doctor).filter(Doctor.available == True).all()

    if not doctors:
        # Ultimate fallback: get any doctor
        doctors = db.query(Doctor).all()

    best_result = None
    best_score = float('inf')

    for doctor in doctors:
        clinic = doctor.clinic
        if not clinic:
            continue

        # Calculate distance
        clinic_coords = (clinic.latitude or 0, clinic.longitude or 0)
        distance = haversine_km(patient_coords[0], patient_coords[1],
                                clinic_coords[0], clinic_coords[1])

        # Find next available slot
        slot = find_next_available_slot(doctor, urgency_tier, db)
        if slot is None:
            continue

        # Score = distance (lower is better)
        # Prefer matching specialty with small bonus
        specialty_bonus = 0 if doctor.specialization in specialties else 1000
        score = distance + specialty_bonus

        if score < best_score:
            best_score = score
            best_result = {
                "doctor_id": doctor.id,
                "doctor_name": doctor.full_name,
                "clinic_id": clinic.id,
                "clinic_name": clinic.name,
                "clinic_address": clinic.address or f"{clinic.city}, {clinic.state}",
                "clinic_city": clinic.city,
                "scheduled_at": slot,
                "distance_km": distance,
                "allocation_reason": (
                    f"Matched {doctor.specialization} specialist at nearest clinic "
                    f"({distance:.1f} km away). "
                    f"Priority: {urgency_tier}."
                ),
            }

    if best_result is None:
        # Fallback: assign first available doctor 24h from now
        fallback_doctor = doctors[0] if doctors else None
        if fallback_doctor and fallback_doctor.clinic:
            clinic = fallback_doctor.clinic
            clinic_coords = (clinic.latitude or 0, clinic.longitude or 0)
            distance = haversine_km(patient_coords[0], patient_coords[1],
                                    clinic_coords[0], clinic_coords[1])
            best_result = {
                "doctor_id": fallback_doctor.id,
                "doctor_name": fallback_doctor.full_name,
                "clinic_id": clinic.id,
                "clinic_name": clinic.name,
                "clinic_address": clinic.address or f"{clinic.city}, {clinic.state}",
                "clinic_city": clinic.city,
                "scheduled_at": datetime.utcnow() + timedelta(hours=24),
                "distance_km": distance,
                "allocation_reason": "fallback_auto_assigned",
            }
        else:
            # No doctors at all
            best_result = {
                "doctor_id": None,
                "doctor_name": "Unassigned",
                "clinic_id": None,
                "clinic_name": "TBD",
                "clinic_address": "TBD",
                "clinic_city": "TBD",
                "scheduled_at": datetime.utcnow() + timedelta(hours=24),
                "distance_km": 0,
                "allocation_reason": "no_doctors_available",
            }

    return best_result
