# WinterWise â€” Phase 2

Interactive campus winter-disruption simulator. The React dashboard calls a Python FastAPI service that runs the Phase 1 explainable allocation engine.

## Requirements
- Python 3.10+
- Node.js 20+ (LTS recommended)
- VS Code

## 1. Start the Python API
Open a terminal in `backend`:

```bash
python -m venv .venv
# Windows PowerShell:
.venv\Scripts\Activate.ps1
# macOS/Linux:
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
```
API health check: http://127.0.0.1:8000/api/health
Interactive API docs: http://127.0.0.1:8000/docs

## 2. Start the React dashboard
Open a second VS Code terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite, usually http://localhost:5173.

Keep both terminals running. Edit inventory or building values and click **Run simulation**.

## 3. Run backend tests
From the `backend` folder:

```bash
python -m unittest discover -s tests -v
```

## Project structure
- `backend/allocation_engine.py` â€” deterministic scoring and constrained allocation
- `backend/main.py` â€” FastAPI endpoints
- `backend/sample_scenario.json` â€” synthetic example
- `frontend/` â€” responsive React dashboard

## Important
All example campus/building/occupancy/resource values are synthetic. The priority score is a transparent planning heuristic, not a validated risk model or a safety/medical recommendation. A responsible human must review real-world conditions and all actions. Before public deployment, configure CORS for the exact frontend origin, add authentication and authorization, validate inputs further, use least-privilege IAM, and avoid storing sensitive personal data.
