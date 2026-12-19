import sqlite3
import json
from pathlib import Path
from datetime import datetime, timezone

DATABASE_PATH = Path(__file__).resolve().parent / "winterwise.db"


def get_connection():
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def initialize_database():
    with get_connection() as connection:
        connection.execute("""
            CREATE TABLE IF NOT EXISTS simulations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                scenario_name TEXT NOT NULL,
                scenario_type TEXT,
                total_occupants INTEGER DEFAULT 0,
                created_at TEXT NOT NULL,
                result_json TEXT NOT NULL
            )
        """)
        connection.commit()


def save_simulation(scenario_name, scenario_type, result):
    created_at = datetime.now(timezone.utc).isoformat()

    with get_connection() as connection:
        cursor = connection.execute("""
            INSERT INTO simulations (
                scenario_name,
                scenario_type,
                total_occupants,
                created_at,
                result_json
            )
            VALUES (?, ?, ?, ?, ?)
        """, (
            scenario_name,
            scenario_type,
            result.get("total_occupants_affected", 0),
            created_at,
            json.dumps(result)
        ))

        connection.commit()
        return cursor.lastrowid, created_at


def get_all_simulations():
    with get_connection() as connection:
        rows = connection.execute("""
            SELECT id, scenario_name, scenario_type,
                   total_occupants, created_at
            FROM simulations
            ORDER BY id DESC
        """).fetchall()

        return [dict(row) for row in rows]


def get_simulation(simulation_id):
    with get_connection() as connection:
        row = connection.execute("""
            SELECT * FROM simulations WHERE id = ?
        """, (simulation_id,)).fetchone()

        if row is None:
            return None

        data = dict(row)
        data["result"] = json.loads(data.pop("result_json"))
        return data


def delete_simulation(simulation_id):
    with get_connection() as connection:
        cursor = connection.execute("""
            DELETE FROM simulations WHERE id = ?
        """, (simulation_id,))

        connection.commit()
        return cursor.rowcount > 0