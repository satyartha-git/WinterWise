"""WinterWise: Explainable winter-risk assessment and resource allocation."""

from math import log1p, isfinite

WEIGHTS = {
    "disruption_severity": 0.30,
    "occupant_vulnerability": 0.25,
    "facility_criticality": 0.20,
    "occupancy": 0.15,
    "duration": 0.10,
}

SCENARIOS = {
    "cold_wave": {
        "name": "Sudden Cold Wave",
        "description": "A sudden temperature drop affecting multiple campus buildings.",
    },
    "heating_failure": {
        "name": "Hostel Heating Failure",
        "description": "Heating disruption affecting hostel occupants.",
    },
    "hot_water_failure": {
        "name": "Hot-Water System Breakdown",
        "description": "Hot-water disruption affecting campus facilities.",
    },
}


def _number(value, field, minimum=0):
    if (
        isinstance(value, bool)
        or not isinstance(value, (int, float))
        or not isfinite(value)
        or value < minimum
    ):
        raise ValueError(
            f"{field} must be a valid number greater than or equal to {minimum}."
        )
    return float(value)


def _whole_number(value, field):
    number = _number(value, field)

    if not number.is_integer():
        raise ValueError(f"{field} must be a whole number.")

    return int(number)
def calculate_risk_score(severity, vulnerability, criticality,
                         occupancy_score, duration_score):
    """Calculate the weighted risk score on a 0–100 scale."""

    score = (
        severity * WEIGHTS["disruption_severity"]
        + vulnerability * WEIGHTS["occupant_vulnerability"]
        + criticality * WEIGHTS["facility_criticality"]
        + occupancy_score * WEIGHTS["occupancy"]
        + duration_score * WEIGHTS["duration"]
    )

    return round(score * 100, 1)

def classify_risk(score):
    if score >= 80:
        return "Critical"
    elif score >= 65:
        return "High"
    elif score >= 40:
        return "Moderate"
    return "Low"


def generate_recommendations(risk_level, unmet):
    recommendations = []

    if risk_level in ("Critical", "High"):
        recommendations.append(
            "Request immediate review by responsible campus staff."
        )

    if unmet["blankets"] > 0:
        recommendations.append(
            f"Arrange {unmet['blankets']} additional blankets."
        )

    if unmet["portable_heaters"] > 0:
        recommendations.append(
            f"Review the shortage of {unmet['portable_heaters']} portable heaters."
        )

    if not recommendations:
        recommendations.append(
            "Allocated resources meet the illustrative demand."
        )

    return recommendations


def allocate_resources(scenario):

    if not isinstance(scenario, dict):
        raise ValueError("Request body must be a JSON object.")

    buildings = scenario.get("buildings")
    inventory = scenario.get("inventory")

    if not isinstance(buildings, list) or not buildings:
        raise ValueError("Provide at least one building.")

    if not isinstance(inventory, dict):
        raise ValueError("Provide an inventory object.")

    scenario_type = scenario.get("scenario_type", "cold_wave")

    if scenario_type not in SCENARIOS:
        raise ValueError("Invalid scenario_type.")

    stock = {
        "blankets": _whole_number(
            inventory.get("blankets"), "inventory.blankets"
        ),
        "portable_heaters": _whole_number(
            inventory.get("portable_heaters"),
            "inventory.portable_heaters",
        ),
    }

    scored = []
    names = set()

    for item in buildings:

        if not isinstance(item, dict) or not item.get("name"):
            raise ValueError("Each building must have a name.")

        name = str(item["name"]).strip()

        if not name:
            raise ValueError("Building name cannot be empty.")

        if name.lower() in names:
            raise ValueError(f"Duplicate building name: {name}")

        names.add(name.lower())

        occupants = _whole_number(
            item.get("occupants_affected"),
            f"{name}.occupants_affected",
        )

        severity = _number(
            item.get("disruption_severity"),
            f"{name}.disruption_severity",
        )

        vulnerability = _number(
            item.get("occupant_vulnerability"),
            f"{name}.occupant_vulnerability",
        )

        criticality = _number(
            item.get("facility_criticality"),
            f"{name}.facility_criticality",
        )

        duration = _number(
            item.get("estimated_duration_hours"),
            f"{name}.estimated_duration_hours",
        )

        if any(v > 5 for v in (severity, vulnerability, criticality)):
            raise ValueError(
                f"{name}: severity, vulnerability and criticality "
                "must be between 0 and 5."
            )

        demand = item.get("demand", {})

        if not isinstance(demand, dict):
            raise ValueError(f"{name}.demand must be an object.")

        blankets = _whole_number(
            demand.get("blankets", 0),
            f"{name}.demand.blankets",
        )

        heaters = _whole_number(
            demand.get("portable_heaters", 0),
            f"{name}.demand.portable_heaters",
        )

        # Normalize occupancy and duration.
        occupancy_score = min(
            5.0,
            log1p(occupants) / log1p(500) * 5,
        )

        duration_score = min(5.0, duration / 12 * 5)

        # Explainable weighted risk score.
        score = calculate_risk_score(
            severity / 5,
            vulnerability / 5,
            criticality / 5,
            occupancy_score / 5,
            duration_score / 5,
    )

        score = round(score, 1)

        drivers = [
            f"Disruption severity: {severity:g}/5",
            f"Occupant vulnerability: {vulnerability:g}/5",
            f"Facility criticality: {criticality:g}/5",
            f"Occupancy impact: {occupants} people affected",
            f"Estimated duration: {duration:g} hours",
        ]

        scored.append({
            "name": name,
            "priority_score": score,
            "risk_level": classify_risk(score),
            "occupants_affected": occupants,
            "demand": {
                "blankets": blankets,
                "portable_heaters": heaters,
            },
            "drivers": drivers,
        })

    # Highest risk receives allocation priority.
    scored.sort(
        key=lambda x: (-x["priority_score"], x["name"].lower())
    )

    results = []
    remaining = dict(stock)

    for rank, item in enumerate(scored, 1):

        allocated = {}
        unmet = {}

        for resource in ("blankets", "portable_heaters"):

            requested = item["demand"][resource]

            given = min(requested, remaining[resource])

            remaining[resource] -= given

            allocated[resource] = given
            unmet[resource] = requested - given

        recommendations = generate_recommendations(
            item["risk_level"], unmet
        )

        results.append({
            "rank": rank,
            "name": item["name"],
            "priority_score": item["priority_score"],
            "risk_level": item["risk_level"],
            "occupants_affected": item["occupants_affected"],
            "allocated": allocated,
            "unmet_demand": unmet,
            "priority_drivers": item["drivers"],
            "recommendations": recommendations,
            "explanation": (
                f"{item['name']} is priority #{rank} with a "
                f"risk score of {item['priority_score']}/100. "
                f"Risk classification: {item['risk_level']}. "
                "Allocation follows descending priority order."
            ),
        })

    total_occupants = sum(
        item["occupants_affected"] for item in results
    )

    risk_summary = {
        level: sum(
            1 for item in results if item["risk_level"] == level
        )
        for level in ("Critical", "High", "Moderate", "Low")
    }

    total_unmet = {
        resource: sum(
            item["unmet_demand"][resource] for item in results
        )
        for resource in ("blankets", "portable_heaters")
    }

    return {
        "scenario_name": str(
            scenario.get("scenario_name", "Untitled winter drill")
        ),
        "scenario_type": scenario_type,
        "scenario_description": SCENARIOS[scenario_type]["description"],
        "results": results,
        "risk_summary": risk_summary,
        "total_unmet_demand": total_unmet,
        "inventory": {
            "initial": stock,
            "remaining": remaining,
        },
        "total_occupants_affected": total_occupants,
        "human_review_required": True,
        "notice": (
            "Synthetic decision-support simulation only. "
            "Verify conditions and recommendations with responsible campus staff."
        ),
    }