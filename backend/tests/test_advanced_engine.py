import pytest

from allocation_engine import (
    allocate_resources,
    classify_risk,
    generate_recommendations,
)


def sample_scenario():
    return {
        "scenario_name": "Advanced Test",
        "scenario_type": "cold_wave",
        "inventory": {
            "blankets": 20,
            "portable_heaters": 10,
        },
        "buildings": [
            {
                "name": "Hostel A",
                "occupants_affected": 100,
                "disruption_severity": 5,
                "occupant_vulnerability": 5,
                "facility_criticality": 5,
                "estimated_duration_hours": 12,
                "demand": {
                    "blankets": 15,
                    "portable_heaters": 5,
                },
            }
        ],
    }


# 1. Risk classification tests

@pytest.mark.parametrize(
    "score, expected",
    [
        (85, "Critical"),
        (70, "High"),
        (50, "Moderate"),
        (20, "Low"),
    ],
)
def test_risk_classification(score, expected):
    assert classify_risk(score) == expected


# 2. Invalid input tests

@pytest.mark.parametrize(
    "invalid_value",
    [-1, 2.5, "invalid", None, True],
)
def test_invalid_blanket_inventory(invalid_value):
    data = sample_scenario()
    data["inventory"]["blankets"] = invalid_value

    with pytest.raises(ValueError):
        allocate_resources(data)


def test_invalid_scenario_type():
    data = sample_scenario()
    data["scenario_type"] = "unknown"

    with pytest.raises(ValueError):
        allocate_resources(data)


def test_duplicate_building_names():
    data = sample_scenario()
    data["buildings"].append(data["buildings"][0].copy())

    with pytest.raises(ValueError):
        allocate_resources(data)


def test_severity_above_limit():
    data = sample_scenario()
    data["buildings"][0]["disruption_severity"] = 6

    with pytest.raises(ValueError):
        allocate_resources(data)


def test_negative_occupants():
    data = sample_scenario()
    data["buildings"][0]["occupants_affected"] = -10

    with pytest.raises(ValueError):
        allocate_resources(data)


def test_missing_inventory():
    data = sample_scenario()
    data["inventory"] = None

    with pytest.raises(ValueError):
        allocate_resources(data)


# 3. Resource allocation tests

def test_allocation_never_exceeds_inventory():
    data = sample_scenario()
    result = allocate_resources(data)

    blankets = sum(
        item["allocated"]["blankets"]
        for item in result["results"]
    )

    heaters = sum(
        item["allocated"]["portable_heaters"]
        for item in result["results"]
    )

    assert blankets <= 20
    assert heaters <= 10


def test_insufficient_inventory_reports_shortage():
    data = sample_scenario()
    data["inventory"] = {
        "blankets": 2,
        "portable_heaters": 1,
    }

    result = allocate_resources(data)

    assert result["total_unmet_demand"]["blankets"] == 13
    assert result["total_unmet_demand"]["portable_heaters"] == 4


def test_remaining_inventory_is_correct():
    result = allocate_resources(sample_scenario())

    assert result["inventory"]["remaining"]["blankets"] == 5
    assert result["inventory"]["remaining"]["portable_heaters"] == 5


def test_zero_inventory():
    data = sample_scenario()
    data["inventory"] = {
        "blankets": 0,
        "portable_heaters": 0,
    }

    result = allocate_resources(data)

    assert result["inventory"]["remaining"]["blankets"] == 0
    assert result["inventory"]["remaining"]["portable_heaters"] == 0


# 4. Priority ranking tests

def test_highest_priority_building_ranked_first():
    data = sample_scenario()

    second = sample_scenario()["buildings"][0].copy()
    second["name"] = "Classroom B"
    second["disruption_severity"] = 1
    second["occupant_vulnerability"] = 1
    second["facility_criticality"] = 1

    data["buildings"].append(second)

    result = allocate_resources(data)

    assert result["results"][0]["name"] == "Hostel A"
    assert result["results"][0]["rank"] == 1


def test_priority_scores_are_descending():
    data = sample_scenario()

    second = sample_scenario()["buildings"][0].copy()
    second["name"] = "Classroom B"
    second["disruption_severity"] = 2

    data["buildings"].append(second)

    result = allocate_resources(data)

    scores = [
        item["priority_score"]
        for item in result["results"]
    ]

    assert scores == sorted(scores, reverse=True)


# 5. Recommendation tests

def test_critical_risk_recommendation():
    recommendations = generate_recommendations(
        "Critical",
        {"blankets": 0, "portable_heaters": 0},
    )

    assert any(
        "immediate review" in item.lower()
        for item in recommendations
    )


def test_shortage_recommendation():
    recommendations = generate_recommendations(
        "Moderate",
        {"blankets": 5, "portable_heaters": 2},
    )

    assert len(recommendations) == 2


def test_no_shortage_recommendation():
    recommendations = generate_recommendations(
        "Low",
        {"blankets": 0, "portable_heaters": 0},
    )

    assert len(recommendations) == 1


# 6. Output structure tests

def test_output_contains_required_fields():
    result = allocate_resources(sample_scenario())

    required_fields = [
        "scenario_name",
        "scenario_type",
        "results",
        "risk_summary",
        "total_unmet_demand",
        "inventory",
        "total_occupants_affected",
        "human_review_required",
        "notice",
    ]

    for field in required_fields:
        assert field in result


def test_total_occupants_calculated_correctly():
    result = allocate_resources(sample_scenario())

    assert result["total_occupants_affected"] == 100


def test_human_review_is_required():
    result = allocate_resources(sample_scenario())

    assert result["human_review_required"] is True