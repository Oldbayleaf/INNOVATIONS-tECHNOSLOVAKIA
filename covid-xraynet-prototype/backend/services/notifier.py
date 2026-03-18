"""
Notification service — prints SMS/email content to terminal console.
No Twilio. No SMTP. Just console output for the prototype.
"""
from datetime import datetime


def send_appointment_notification(patient_name: str, patient_phone: str,
                                  patient_email: str, result_label: str,
                                  covid_prob: float, urgency: str,
                                  doctor_name: str, clinic_name: str,
                                  clinic_address: str, scheduled_at: datetime):
    """Print simulated SMS and email notifications to the console."""

    print("\n" + "=" * 60)
    print("📱 SMS NOTIFICATION (simulated)")
    print("=" * 60)
    print(f"TO: {patient_phone}")
    print(f"COVID-XRayNet: Result ready for {patient_name}.")
    if result_label == "covid_positive":
        print(f"RESULT: COVID-19 DETECTED ({covid_prob:.0%} probability)")
    else:
        print(f"RESULT: No COVID-19 detected")
    print(f"Appointment: Dr. {doctor_name} at {clinic_name}")
    print(f"When: {scheduled_at.strftime('%d %b %Y at %I:%M %p')}")
    print(f"Urgency: {urgency.upper()}")

    print("\n" + "=" * 60)
    print("📧 EMAIL NOTIFICATION (simulated)")
    print("=" * 60)
    print(f"TO: {patient_email}")
    print(f"SUBJECT: Your COVID-19 Screening Result — {result_label.replace('_', ' ').title()}")
    print(f"Dear {patient_name},")
    print(f"Your chest X-ray has been analyzed.")
    if result_label == "covid_positive":
        print(f"RESULT: COVID-19 DETECTED ({covid_prob:.0%} confidence)")
        print(f"Urgency Level: {urgency.upper()}")
        print(f"Please self-isolate and attend your appointment.")
    else:
        print(f"RESULT: No COVID-19 detected. Your lungs appear normal.")
    print(f"\nDoctor: Dr. {doctor_name}")
    print(f"Clinic: {clinic_name}")
    print(f"Address: {clinic_address}")
    print(f"Date/Time: {scheduled_at.strftime('%A, %d %B %Y at %I:%M %p')}")
    print("=" * 60 + "\n")
