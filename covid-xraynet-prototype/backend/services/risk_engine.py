"""
Risk score computation engine — identical to production logic.
"""


def compute_risk_score(abnormality_probability: float, age: int,
                       conditions: list, spo2: float = None) -> dict:
    """
    Compute a composite risk score based on:
    - Disease probability (50% weight)
    - Age factor (15% weight)
    - Comorbidity count (20% weight)
    - SpO2 level (15% weight)

    Returns risk_score, urgency_tier, and factor breakdown.
    """
    # Age factor
    if age > 60:
        age_factor = 1.0
    elif age > 40:
        age_factor = 0.6
    else:
        age_factor = 0.2

    # Comorbidity factor (count of conditions patient has)
    n = len(conditions) if conditions else 0
    if n == 0:
        comorbidity_factor = 0.0
    elif n == 1:
        comorbidity_factor = 0.5
    else:
        comorbidity_factor = 1.0

    # SpO2 factor
    if spo2 is None:
        spo2_factor = 0.2
    elif spo2 < 92:
        spo2_factor = 1.0
    elif spo2 < 95:
        spo2_factor = 0.5
    else:
        spo2_factor = 0.0

    risk_score = (
        abnormality_probability * 0.50 +
        age_factor * 0.15 +
        comorbidity_factor * 0.20 +
        spo2_factor * 0.15
    )

    risk_score = round(min(1.0, max(0.0, risk_score)), 4)

    if risk_score > 0.75:
        urgency = "critical"
    elif risk_score > 0.50:
        urgency = "urgent"
    else:
        urgency = "routine"

    return {
        "risk_score": risk_score,
        "urgency_tier": urgency,
        "factors": {
            "disease_contribution": round(abnormality_probability * 0.50, 4),
            "age_contribution": round(age_factor * 0.15, 4),
            "comorbidity_contribution": round(comorbidity_factor * 0.20, 4),
            "spo2_contribution": round(spo2_factor * 0.15, 4),
        }
    }
