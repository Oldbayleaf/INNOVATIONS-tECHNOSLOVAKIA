"""
Seed script — populates the database with rich demo data.
Run: python seed.py
"""
import sys, os, random, uuid
sys.path.insert(0, os.path.dirname(__file__))

from datetime import date, datetime, timedelta
from pathlib import Path
from database import Base, engine, SessionLocal  # type: ignore
from models import (User, Patient, PatientCondition, Clinic, Doctor,
                    DoctorSchedule, Scan, Appointment, ConsultationNote, MedicalRecord)  # type: ignore
from auth import hash_password  # type: ignore
from create_sample_xray import create_sample_xray  # type: ignore
from services.mock_ml import MockPulmoModel  # type: ignore
from services.risk_engine import compute_risk_score  # type: ignore

random.seed(42)
ml_model = MockPulmoModel()


def seed():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)

    # Ensure upload dirs
    for folder in ["uploads/xrays", "uploads/heatmaps", "uploads/records"]:
        Path(folder).mkdir(parents=True, exist_ok=True)

    db = SessionLocal()

    try:
        # ══════════════════════════════════════════════
        #  USERS
        # ══════════════════════════════════════════════
        admin = User(email="admin@demo.com", password_hash=hash_password("Admin@123"), role="admin")
        radio_user = User(email="radio@demo.com", password_hash=hash_password("Radio@123"), role="radiologist")

        doc_users = []
        for i in range(1, 41):
            u = User(email=f"doctor{i}@demo.com", password_hash=hash_password("Doctor@123"), role="doctor")
            doc_users.append(u)

        pat_users = []
        for i in range(1, 201):
            u = User(email=f"patient{i}@demo.com", password_hash=hash_password("Patient@123"), role="patient")
            pat_users.append(u)

        for u in [admin, radio_user] + doc_users + pat_users:
            db.add(u)
        db.flush()

        # ══════════════════════════════════════════════
        #  CLINICS (Generate 20)
        # ══════════════════════════════════════════════
        clinic_names = ["General Hospital", "Medical Center", "Super Speciality", "Care Clinic", "Health Institute", "Diagnostic Center", "Nursing Home", "Polyclinic"]
        prefixes = ["City", "Apollo", "Sunrise", "Fortis", "Medanta", "Max", " ग्लोबल ", "Metro", "Prime", "Lifeline"]
        cities = [("Mumbai", "Maharashtra", 19.0, 72.8), ("Delhi", "Delhi", 28.7, 77.1), ("Pune", "Maharashtra", 18.5, 73.8), 
                  ("Bangalore", "Karnataka", 12.9, 77.5), ("Chennai", "Tamil Nadu", 13.0, 80.2), ("Kolkata", "West Bengal", 22.5, 88.3)]
        
        clinics = []
        for i in range(20):
            c_name = f"{random.choice(prefixes)} {random.choice(clinic_names)} {i+1}"
            city, state, lat, lon = random.choice(cities)
            c = Clinic(name=c_name, address=f"Street {random.randint(1, 100)}, {city}", city=city, state=state, 
                       latitude=lat + random.uniform(-0.1, 0.1), longitude=lon + random.uniform(-0.1, 0.1), phone=f"+91 22 2222 {1000+i}")
            db.add(c)
            clinics.append(c)
        db.flush()

        # ══════════════════════════════════════════════
        #  DOCTORS (Generate 40)
        # ══════════════════════════════════════════════
        first_names = ["Priya", "Rahul", "Anita", "Vikram", "Sneha", "Arjun", "Sanjay", "Meera", "Deepak", "Ananya", "Rajesh", "Kavitha", "Mohammed", "Lakshmi", "Rakesh", "Anjali"]
        last_names = ["Sharma", "Mehta", "Iyer", "Singh", "Patil", "Gupta", "Kumar", "Reddy", "Joshi", "Menon", "Patel", "Venkatesh", "Iqbal", "Nair"]
        specializations = ["pulmonology", "general_physician", "infectious_disease", "emergency_medicine", "internal_medicine"]
        
        doctors = []
        for idx in range(40):
            d_name = f"Dr. {random.choice(first_names)} {random.choice(last_names)}"
            d = Doctor(user_id=doc_users[idx].id, full_name=d_name, specialization=random.choice(specializations),
                       clinic_id=random.choice(clinics).id, phone=f"+91 987650{str(idx).zfill(3)}", available=True,
                       max_daily_appointments=random.randint(12, 25))
            db.add(d)
            doctors.append(d)
        db.flush()

        for doctor in doctors:
            for day in range(6):
                sched = DoctorSchedule(doctor_id=doctor.id, day_of_week=day, start_time="09:00", end_time="17:00", slot_duration_minutes=30, is_active=True)
                db.add(sched)

        # ══════════════════════════════════════════════
        #  PATIENTS (Generate 200)
        # ══════════════════════════════════════════════
        patients = []
        for idx in range(200):
            p_name = f"{random.choice(first_names)} {random.choice(last_names)}"
            dob = date(random.randint(1940, 2005), random.randint(1, 12), random.randint(1, 28))
            city_data = random.choice(cities)
            prev_resp = random.random() < 0.3
            p = Patient(
                user_id=pat_users[idx].id, full_name=p_name,
                date_of_birth=dob, sex=random.choice(["male", "female"]), blood_group=random.choice(["A+", "O+", "B+", "AB+", "A-", "O-", "B-", "AB-"]),
                phone=f"+91 987654{str(idx).zfill(4)}", city=city_data[0], state=city_data[1],
                vaccination_status=random.choice(["unvaccinated", "partial", "fully_vaccinated", "boosted"]),
                vaccine_type=random.choice(["Covishield", "Covaxin", "Sputnik V"]) if random.random() > 0.2 else "",
                previous_respiratory_disease=prev_resp,
                previous_disease_date=date(random.randint(2020, 2023), random.randint(1, 12), random.randint(1, 28)) if prev_resp else None,
                current_medications="None" if random.random() > 0.4 else "Aspirin 75mg, Metoprolol 50mg",
                emergency_contact=f"Relative - +91 999999{str(idx).zfill(4)}",
                profile_complete=True,
            )
            db.add(p)
            patients.append(p)
        db.flush()

        cond_pool = ["Diabetes", "Hypertension", "Asthma", "Cardiac Disease", "COPD", "Obesity"]
        for idx in range(200):
            if random.random() < 0.6:
                for c_name in random.sample(cond_pool, random.randint(1, 3)):  # type: ignore
                    c = PatientCondition(patient_id=patients[idx].id, condition_name=c_name, severity=random.choice(["mild", "moderate", "severe"]), diagnosed_date=date(2020, 1, 1))  # type: ignore
                    db.add(c)
        db.flush()

        # ══════════════════════════════════════════════
        #  GENERATE SAMPLE X-RAYS
        # ══════════════════════════════════════════════
        xray_files_dark = []
        xray_files_light = []
        for i in range(15):
            fname = f"uploads/xrays/abnormal_{i}.jpg"
            create_sample_xray(fname, has_opacity=True)
            xray_files_dark.append(fname)
        for i in range(15):
            fname = f"uploads/xrays/normal_{i}.jpg"
            create_sample_xray(fname, has_opacity=False)
            xray_files_light.append(fname)

        create_sample_xray("../sample_xray.jpg", has_opacity=True)
        create_sample_xray("../sample_xray_normal.jpg", has_opacity=False)

        # ══════════════════════════════════════════════
        #  CREATE SCANS ACROSS 7 DAYS (Generate ~400)
        # ══════════════════════════════════════════════
        today = date.today()
        all_scans = []

        scan_schedule = []
        # ====== GUARANTEED DEMO DATA ======
        for _ in range(8):
            scan_schedule.append((0, 0, True))   # Today, Patient 1, Abnormal
            scan_schedule.append((1, 0, False))  # Yesterday, Patient 1, Normal
            scan_schedule.append((0, random.randint(1, 199), True)) # Today, Random Pat, Abnormal
            scan_schedule.append((0, random.randint(1, 199), False))# Today, Random Pat, Normal
        # ===================================
        for i in range(400):
            days_back = random.choice([0, 0, 0, 1, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14])
            pat_idx = random.randint(0, 199)
            is_abnormal = random.random() < 0.4
            scan_schedule.append((days_back, pat_idx, is_abnormal))

        for days_back, pat_idx, is_covid_like in scan_schedule:
            patient = patients[pat_idx]
            scan_date = today - timedelta(days=days_back)

            # Pick appropriate X-ray file
            if is_covid_like:
                xray_file = random.choice(xray_files_dark)
            else:
                xray_file = random.choice(xray_files_light)

            # Run mock ML prediction
            try:
                result = ml_model.predict(xray_file)
                abnormality_prob = result["abnormality_probability"]
                normal_prob = result["normal_probability"]
                pred_label = result["prediction_label"]
            except Exception:
                abnormality_prob = random.uniform(0.6, 0.95) if is_covid_like else random.uniform(0.05, 0.35)
                normal_prob = 1.0 - abnormality_prob
                pred_label = random.choice(["pneumonia", "tuberculosis", "covid_19", "bronchitis"]) if abnormality_prob > 0.5 else "normal"

            # Generate heatmap
            heatmap_path = f"uploads/heatmaps/hm_{str(uuid.uuid4().hex)[:8]}.jpg"  # type: ignore
            try:
                ml_model.generate_heatmap(xray_file, heatmap_path)
            except Exception:
                pass

            # Build conditions list
            conds = db.query(PatientCondition).filter(PatientCondition.patient_id == patient.id).all()
            cond_names = [c.condition_name for c in conds]

            p_dob = patient.date_of_birth or date(1980, 1, 1)
            age = (today - p_dob).days // 365
            spo2_val = float(f"{random.uniform(88, 99):.1f}") if random.random() > 0.3 else None

            risk_result = compute_risk_score(
                abnormality_probability=abnormality_prob, age=age,
                conditions=cond_names, spo2=spo2_val
            )

            risk_score = risk_result["risk_score"]
            urgency = risk_result["urgency_tier"]

            # Timestamp spread across the day
            hour = random.randint(7, 21)
            minute = random.randint(0, 59)
            scan_datetime = datetime(scan_date.year, scan_date.month, scan_date.day, hour, minute)

            is_reviewed = days_back > 1 or (days_back == 1 and random.random() < 0.6)

            scan = Scan(
                patient_id=patient.id,
                original_image_path=xray_file,
                heatmap_image_path=heatmap_path,
                abnormality_probability=float(f"{abnormality_prob:.4f}"),
                normal_probability=float(f"{normal_prob:.4f}"),
                prediction_label=pred_label,
                confidence_score=float(f"{max(abnormality_prob, normal_prob):.4f}"),
                risk_score=float(f"{risk_score:.4f}"),
                urgency_tier=urgency,
                spo2_at_scan=spo2_val,
                symptom_onset_days=random.choice([None, random.randint(1, 10)]),
                model_version="mock_v1",
                status="completed",                    # ← KEY FIX
                radiologist_reviewed=is_reviewed,
                radiologist_notes="Findings consistent with AI assessment. No additional concerns." if is_reviewed and random.random() < 0.7 else None,
                created_at=scan_datetime,
            )
            db.add(scan)
            db.flush()
            all_scans.append((scan, patient, urgency, scan_datetime, spo2_val, cond_names))

        # ══════════════════════════════════════════════
        #  CREATE APPOINTMENTS from scans
        # ══════════════════════════════════════════════
        statuses_past = ["completed", "completed", "completed", "no_show", "cancelled"]
        for scan, patient, urgency, scan_dt, spo2_val, cond_names in all_scans:
            # Abnormal baseline gets appointments; ~50% of normal scans do too
            if scan.prediction_label == "normal" and random.random() < 0.5:
                continue

            # GUARANTEE DOCTOR 1 GETS APPOINTMENTS (Especially Patient 1's)
            if patient.id == patients[0].id or (scan_dt.date() == today and random.random() < 0.2):
                doctor = doctors[0]
            else:
                doctor = random.choice(doctors)
            clinic = db.query(Clinic).filter(Clinic.id == doctor.clinic_id).first()

            sched_time = scan_dt + timedelta(hours=random.randint(2, 72))
            is_past = sched_time.date() < today

            if is_past:
                status = random.choice(statuses_past)
            elif sched_time.date() == today:
                status = random.choice(["scheduled", "confirmed", "confirmed"])
            else:
                status = "scheduled"

            appt = Appointment(
                patient_id=patient.id,
                doctor_id=doctor.id,
                clinic_id=clinic.id if clinic else None,
                scan_id=scan.id,
                urgency_tier=urgency,
                scheduled_at=sched_time,
                status=status,
                distance_km=float(f"{random.uniform(1.5, 25.0):.1f}"),
                created_at=scan_dt,
            )
            db.add(appt)
            db.flush()

            # Consultation notes for completed appointments
            if status == "completed":
                diagnoses = [
                    "COVID-19 pneumonia, bilateral ground-glass opacities",
                    "Mild COVID-19 infection, no respiratory distress",
                    "Moderate COVID-19 with secondary bacterial infection",
                    "Normal chest — COVID test negative, viral URI likely",
                    "COVID-19 resolved, post-COVID interstitial changes",
                    "Bilateral consolidation consistent with COVID-19",
                ]
                treatments = [
                    "Remdesivir 200mg IV, Dexamethasone 6mg, Enoxaparin 40mg SC, supportive O2",
                    "Home isolation, Paracetamol 500mg TDS, hydration, monitor SpO2",
                    "Favipiravir 1800mg then 800mg BD x5d, Azithromycin 500mg OD x3d",
                    "Symptomatic management, steam inhalation, reassurance",
                    "Pulmonary rehabilitation, Budecort inhaler, follow-up CT in 6w",
                    "ICU admission, high-flow O2, Tocilizumab 8mg/kg if deterioration",
                ]
                note = ConsultationNote(
                    appointment_id=appt.id,
                    doctor_id=doctor.id,
                    chief_complaint=random.choice([
                        "Dry cough, fever x3d",
                        "Breathlessness, body ache",
                        "Loss of taste/smell, fatigue",
                        "Persistent cough, chest tightness",
                        "High fever, chills, myalgia",
                    ]),
                    clinical_findings=random.choice([
                        "Bilateral crepitations, SpO2 92%",
                        "Clear lungs, mild tachycardia",
                        "Reduced air entry right lower zone",
                        "Wheeze bilateral, SpO2 95%",
                        "Coarse crepitations bilateral bases",
                    ]),
                    diagnosis=random.choice(diagnoses),
                    treatment_plan=random.choice(treatments),
                    additional_tests=random.choice([
                        "RT-PCR, CBC, CRP, D-dimer, Ferritin",
                        "HRCT Chest, IL-6, Procalcitonin",
                        "None required",
                        "Sputum culture, ABG",
                        "Follow-up CXR in 2 weeks",
                    ]),
                    follow_up_date=today + timedelta(days=random.randint(3, 14)),
                )
                db.add(note)

        db.commit()

        # ══════════════════════════════════════════════
        #  PRINT SUMMARY
        # ══════════════════════════════════════════════
        total_scans = db.query(Scan).count()
        total_appts = db.query(Appointment).count()
        total_notes = db.query(ConsultationNote).count()
        covid_pos = db.query(Scan).filter(Scan.prediction_label == "covid_positive").count()
        unreviewed = db.query(Scan).filter(Scan.radiologist_reviewed == False).count()
        completed_scans = db.query(Scan).filter(Scan.status == "completed").count()

        today_start = datetime(today.year, today.month, today.day)
        today_end = today_start + timedelta(days=1)
        scans_today = db.query(Scan).filter(Scan.created_at >= today_start, Scan.created_at < today_end).count()

        # Count scans for patient1
        p1_scans = db.query(Scan).filter(Scan.patient_id == patients[0].id).count()

        print()
        print("=" * 66)
        print("          X-Link — DATABASE SEEDED SUCCESSFULLY          ")
        print("=" * 66)
        print(f" {'Patients':<24} {len(patients)}")
        print(f" {'Doctors':<24} {len(doctors)}")
        print(f" {'Clinics':<24} {len(clinics)}")
        print(f" {'Total Scans':<24} {total_scans}  (all status=completed)")
        print(f" {'Abnormal Scans':<24} {covid_pos}")
        print(f" {'Scans Today':<24} {scans_today}")
        print(f" {'Unreviewed Scans':<24} {unreviewed}")
        print(f" {'Appointments':<24} {total_appts}")
        print(f" {'Consultation Notes':<24} {total_notes}")
        print(f" {'Patient1 Scans':<24} {p1_scans}  (Arjun Sharma)")
        print("-" * 66)
        print(f" {'Role':<14} {'Email':<24} {'Password':<14}")
        print("-" * 66)
        print(f" {'Admin':<14} {'admin@demo.com':<24} {'Admin@123':<14}")
        print(f" {'Doctor':<14} {'doctor1@demo.com':<24} {'Doctor@123':<14}")
        print(f" {'Radiologist':<14} {'radio@demo.com':<24} {'Radio@123':<14}")
        print(f" {'Patient':<14} {'patient1@demo.com':<24} {'Patient@123':<14}")
        print("=" * 66)

    except Exception as e:
        db.rollback()
        print(f"\nSeeding failed: {e}")
        import traceback
        traceback.print_exc()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed()
