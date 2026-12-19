import json
import sqlite3
import database

import pytest
from datetime import datetime


@pytest.fixture
def test_db(tmp_path, monkeypatch):
    """Use a separate temporary database for every test."""
    test_database_path = tmp_path / "test_winterwise.db"

    monkeypatch.setattr(
        database,
        "DATABASE_PATH",
        test_database_path
    )

    database.initialize_database()

    return test_database_path


def sample_result():
    return {
        "total_occupants_affected": 150,
        "scenario_type": "cold_wave",
        "results": [
            {
                "name": "Hostel A",
                "risk_level": "High"
            }
        ]
    }


def test_database_initialization(test_db):
    assert test_db.exists()

    with sqlite3.connect(test_db) as connection:
        cursor = connection.execute(
            "SELECT name FROM sqlite_master WHERE type='table'"
        )
        tables = [row[0] for row in cursor.fetchall()]

    assert "simulations" in tables


def test_save_simulation(test_db):
    simulation_id, created_at = database.save_simulation(
        "Test Cold Wave",
        "cold_wave",
        sample_result()
    )

    assert simulation_id == 1
    assert created_at is not None

    datetime.fromisoformat(created_at)


def test_get_all_simulations(test_db):
    database.save_simulation(
        "Simulation One",
        "cold_wave",
        sample_result()
    )

    database.save_simulation(
        "Simulation Two",
        "heating_failure",
        sample_result()
    )

    history = database.get_all_simulations()

    assert len(history) == 2
    assert history[0]["scenario_name"] == "Simulation Two"
    assert history[1]["scenario_name"] == "Simulation One"


def test_get_simulation_details(test_db):
    simulation_id, _ = database.save_simulation(
        "Hostel Heating Test",
        "heating_failure",
        sample_result()
    )

    simulation = database.get_simulation(simulation_id)

    assert simulation is not None
    assert simulation["scenario_name"] == "Hostel Heating Test"
    assert simulation["result"]["total_occupants_affected"] == 150


def test_get_missing_simulation(test_db):
    simulation = database.get_simulation(999)

    assert simulation is None


def test_delete_simulation(test_db):
    simulation_id, _ = database.save_simulation(
        "Delete Test",
        "cold_wave",
        sample_result()
    )

    deleted = database.delete_simulation(simulation_id)

    assert deleted is True
    assert database.get_simulation(simulation_id) is None


def test_delete_missing_simulation(test_db):
    deleted = database.delete_simulation(999)

    assert deleted is False


def test_saved_result_is_valid_json(test_db):
    simulation_id, _ = database.save_simulation(
        "JSON Test",
        "cold_wave",
        sample_result()
    )

    simulation = database.get_simulation(simulation_id)

    assert isinstance(simulation["result"], dict)
    assert simulation["result"]["scenario_type"] == "cold_wave"


def test_multiple_records_have_unique_ids(test_db):
    first_id, _ = database.save_simulation(
        "First",
        "cold_wave",
        sample_result()
    )

    second_id, _ = database.save_simulation(
        "Second",
        "heating_failure",
        sample_result()
    )

    assert first_id != second_id