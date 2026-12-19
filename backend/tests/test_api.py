
import pytest
from fastapi.testclient import TestClient

import database
from main import app


@pytest.fixture
def client(tmp_path, monkeypatch):
    """Create an isolated temporary database for API tests."""
    test_database_path = tmp_path / "test_api.db"

    monkeypatch.setattr(
        database,
        "DATABASE_PATH",
        test_database_path
    )

    with TestClient(app) as test_client:
        yield test_client


def sample_payload():
    return {
        "scenario_name": "API Cold Wave Test",
        "scenario_type": "cold_wave",
        "inventory": {
            "blankets": 50,
            "portable_heaters": 5
        },
        "buildings": [
            {
                "name": "Hostel A",
                "occupants_affected": 100,
                "disruption_severity": 4,
                "occupant_vulnerability": 4,
                "facility_criticality": 5,
                "estimated_duration_hours": 8,
                "demand": {
                    "blankets": 30,
                    "portable_heaters": 3
                }
            }
        ]
    }


def test_health_endpoint(client):
    response = client.get("/api/health")

    assert response.status_code == 200
    assert response.json()["status"] == "ok"
    assert response.json()["database"] == "connected"


def test_simulate_endpoint(client):
    response = client.post(
        "/api/simulate",
        json=sample_payload()
    )

    assert response.status_code == 200

    data = response.json()

    assert data["scenario_name"] == "API Cold Wave Test"
    assert data["total_occupants_affected"] == 100
    assert data["simulation_id"] == 1
    assert "saved_at" in data


def test_simulation_is_saved_in_history(client):
    client.post("/api/simulate", json=sample_payload())

    response = client.get("/api/history")

    assert response.status_code == 200

    history = response.json()

    assert len(history) == 1
    assert history[0]["scenario_name"] == "API Cold Wave Test"


def test_get_simulation_details(client):
    create_response = client.post(
        "/api/simulate",
        json=sample_payload()
    )

    simulation_id = create_response.json()["simulation_id"]

    response = client.get(
        f"/api/history/{simulation_id}"
    )

    assert response.status_code == 200
    assert response.json()["id"] == simulation_id
    assert response.json()["result"]["scenario_name"] == "API Cold Wave Test"


def test_missing_simulation_returns_404(client):
    response = client.get("/api/history/999")

    assert response.status_code == 404
    assert response.json()["detail"] == "Simulation not found"


def test_delete_simulation(client):
    create_response = client.post(
        "/api/simulate",
        json=sample_payload()
    )

    simulation_id = create_response.json()["simulation_id"]

    response = client.delete(
        f"/api/history/{simulation_id}"
    )

    assert response.status_code == 200
    assert response.json()["simulation_id"] == simulation_id

    details_response = client.get(
        f"/api/history/{simulation_id}"
    )

    assert details_response.status_code == 404


def test_delete_missing_simulation_returns_404(client):
    response = client.delete("/api/history/999")

    assert response.status_code == 404


def test_invalid_scenario_type_returns_400(client):
    payload = sample_payload()
    payload["scenario_type"] = "invalid_scenario"

    response = client.post(
        "/api/simulate",
        json=payload
    )

    assert response.status_code == 400


def test_missing_buildings_returns_400(client):
    payload = sample_payload()
    payload["buildings"] = []

    response = client.post(
        "/api/simulate",
        json=payload
    )

    assert response.status_code == 400
