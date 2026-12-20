# ❄️ WinterWise — Campus Cold-Spell Response Intelligence

**An Interactive Campus Winter-Disruption Simulation and Resource Allocation Platform**

WinterWise is a web-based decision-support prototype designed to help campus administrators understand winter-related disruptions and plan the allocation of limited resources such as blankets and portable heaters.

It uses an explainable risk-scoring approach and a resource-allocation algorithm to prioritise affected campus buildings, identify shortages and generate actionable recommendations.

> **Note:** WinterWise is an academic prototype using synthetic data. Its risk scores are illustrative planning indicators, not validated predictions or real-world safety assessments.

---

## 🌐 Live Application

- **Frontend:** [https://winterwise-topaz.vercel.app](https://winterwise-topaz.vercel.app)
- **Backend API:** [https://winterwise.onrender.com](https://winterwise.onrender.com)
- **API Health Check:** [https://winterwise.onrender.com/api/health](https://winterwise.onrender.com/api/health)
- **API Documentation:** [https://winterwise.onrender.com/docs](https://winterwise.onrender.com/docs)

The backend runs on Render's free tier and may take some time to wake up after inactivity.

---

## 🎯 Problem Statement

During severe winter conditions, campuses may experience disruptions such as sudden cold waves, heating-system failures and hot-water system breakdowns.

These situations can affect students, staff and essential campus facilities. Administrators may have limited resources and need to decide which buildings should receive priority.

WinterWise addresses this planning challenge through an interactive simulation that helps users:

- Identify buildings requiring attention.
- Compare the relative severity of disruptions.
- Prioritise limited resources.
- Identify unmet resource demand.
- Understand the reasoning behind allocation decisions.

---

## 💡 Proposed Solution

WinterWise provides an interactive dashboard where users can configure a simulated winter-disruption scenario, enter building information and specify available resources.

The backend calculates explainable priority scores, ranks affected buildings and allocates resources according to available inventory.

The application presents the results through a dashboard with risk classifications, allocation summaries, recommendations and simulation history.

---

## ✨ Key Features

### 1. Multiple Winter-Disruption Scenarios

- Sudden Cold Wave
- Hostel Heating Failure
- Hot-Water System Breakdown

### 2. Explainable Risk Scoring

Buildings are evaluated using five weighted factors:

| Risk Factor            | Weight |
| ---------------------- | -----: |
| Disruption Severity    |    30% |
| Occupant Vulnerability |    25% |
| Facility Criticality   |    20% |
| Occupancy              |    15% |
| Estimated Duration     |    10% |

### 3. Risk Classification

| Risk Score | Classification |
| ---------- | -------------- |
| 80–100     | Critical       |
| 65–79.9    | High           |
| 40–64.9    | Moderate       |
| Below 40   | Low            |

### 4. Resource Allocation

- Prioritises buildings using calculated risk scores.
- Allocates available blankets and portable heaters.
- Prevents allocation from exceeding available inventory.
- Calculates unmet demand and resource shortages.

### 5. Recommendations and Analytics

- Building-level priority information.
- Resource allocation summaries.
- Unmet demand reporting.
- Explainable recommendations.

### 6. Simulation History and Comparison

- Save and review previous simulations.
- View historical results.
- Compare different simulation outcomes.

---

## 🛠️ Technology Stack

| Component        | Technology      |
| ---------------- | --------------- |
| Frontend         | React.js        |
| Build Tool       | Vite            |
| Backend          | Python          |
| API Framework    | FastAPI         |
| Database         | SQLite          |
| Testing          | Python unittest |
| Frontend Hosting | Vercel          |
| Backend Hosting  | Render          |
| Version Control  | Git and GitHub  |

---

## 🏗️ System Architecture

```text
             User
               |
               v
      React + Vite Dashboard
               |
               v
          FastAPI Backend
               |
               v
       Allocation Engine
               |
       +-------+-------+
       |               |
       v               v
  Risk Scoring    Resource Allocation
       |               |
       +-------+-------+
               |
               v
       Simulation Results
               |
       +-------+-------+
       |               |
       v               v
   Dashboard       SQLite History
```

---

## 📂 Project Structure

```text
WinterWise/
│
├── backend/
│   ├── main.py
│   ├── allocation_engine.py
│   ├── database.py
│   ├── requirements.txt
│   ├── sample_scenario.json
│   └── tests/
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── index.html
│
└── README.md
```

---

## 🚀 Run Locally

### Requirements

- Python 3.10 or later
- Node.js 20 or later
- Git
- Visual Studio Code (recommended)

### Step 1: Clone the Repository

```bash
git clone https://github.com/satyartha-git/WinterWise.git
cd WinterWise
```

### Step 2: Start the Backend

```bash
cd backend
python -m venv .venv
```

Activate the environment on Windows PowerShell:

```powershell
.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the API:

```bash
uvicorn main:app --reload
```

Backend addresses:

- API: [http://127.0.0.1:800](http://127.0.0.1:800)
- Health: [http://127.0.0.1:8000/api/health](http://127.0.0.1:8000/api/health)
- API documentation: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

### Step 3: Start the Frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL provided by Vite, usually:

[http://localhost:5173](http://localhost:5173)

Keep both terminals running while using the local application.

---

## 🧪 Run Backend Tests

From the backend directory:

```bash
python -m unittest discover -s tests -v
```

The tests cover resource allocation constraints, priority ordering, unmet demand and input validation.

---

## 📊 Example Simulation

A sample campus scenario includes:

- Hostel A
- Hostel B
- Library
- 100 available blankets
- 10 available portable heaters

The system evaluates the buildings, calculates their priority scores and allocates resources according to available inventory.

When demand exceeds inventory, the application reports the unmet demand instead of allocating unavailable resources.

All example values are synthetic.

---

## ☁️ Cloud Deployment and AWS

The current application deployment uses:

- Vercel for the React frontend.
- Render for the Python FastAPI backend.

**AWS integration:** No AWS service is currently claimed as part of the deployed application. Any AWS integration added for a hackathon submission should be documented here only after it has actually been implemented and tested.

---

## ⚠️ Limitations and Responsible Use

- The application uses synthetic demonstration data.
- Risk scores are based on a deterministic weighted formula, not a trained machine-learning model.
- The same general risk-scoring formula is currently used across the three scenario types.
- SQLite history on the free Render instance is not guaranteed to persist across restarts or redeployments.
- The application is a decision-support prototype, not an operational emergency-management system.
- Real-world decisions require human review and appropriate institutional procedures.

---

## 🔮 Future Scope

- Integration with verified weather information.
- Scenario-specific risk indicators.
- Improved resource-demand forecasting.
- Persistent cloud database storage.
- Role-based access and authentication.
- Integration with appropriate AWS services.
- More advanced analytics and visualisation.

---

## 👨‍💻 Project Information

**Project:** WinterWise — Campus Cold-Spell Response Intelligence

**Developer:** Satyartha Agarwal

**Development Approach:** Individual Project

**GitHub:** [https://github.com/satyartha-git/WinterWise](https://github.com/satyartha-git/WinterWise)

---

## 📜 Disclaimer

WinterWise is an educational and experimental software prototype. It is intended to demonstrate explainable risk scoring, simulation and resource-allocation concepts using synthetic data. It must not be used as the sole basis for actual emergency, medical or safety decisions.
