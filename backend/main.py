from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from allocation_engine import allocate_resources

from database import (
    initialize_database,
    save_simulation,
    get_all_simulations,
    get_simulation,
    delete_simulation,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    initialize_database()
    yield


app = FastAPI(
    title="WinterWise API",
    version="0.3.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    aallow_origins=[
    "http://localhost:5173",
    "https://winterwise-topaz.vercel.app",
],
    allow_credentials=False,
    allow_methods=["GET", "POST", "DELETE"],
    allow_headers=["Content-Type"],
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    initialize_database()
    yield


@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "service": "WinterWise API",
        "database": "connected"
    }


@app.post("/api/simulate")
def simulate(payload: dict):
    try:
        result = allocate_resources(payload)

        simulation_id, created_at = save_simulation(
            payload.get("scenario_name", "Unnamed Simulation"),
            payload.get("scenario_type", "cold_wave"),
            result
        )

        result["simulation_id"] = simulation_id
        result["saved_at"] = created_at

        return result

    except (ValueError, TypeError) as exc:
        raise HTTPException(status_code=400, detail=str(exc))

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Simulation could not be saved: {str(exc)}"
        )


@app.get("/api/history")
def simulation_history():
    return get_all_simulations()


@app.get("/api/history/{simulation_id}")
def simulation_details(simulation_id: int):
    simulation = get_simulation(simulation_id)

    if simulation is None:
        raise HTTPException(
            status_code=404,
            detail="Simulation not found"
        )

    return simulation


@app.delete("/api/history/{simulation_id}")
def remove_simulation(simulation_id: int):
    deleted = delete_simulation(simulation_id)

    if not deleted:
        raise HTTPException(
            status_code=404,
            detail="Simulation not found"
        )

    return {
        "message": "Simulation deleted successfully",
        "simulation_id": simulation_id
    }
