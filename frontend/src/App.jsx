import { useMemo, useState } from "react";
import Analytics from "./Analytics";
import History from "./History";
import Compare from "./Compare";
const starter = {
  scenario_name: "Campus cold-wave drill",
  scenario_type: "cold_wave",
  inventory: { blankets: 100, portable_heaters: 10 },
  buildings: [
    { name: "Hostel A", occupants_affected: 120, disruption_severity: 5, occupant_vulnerability: 4, facility_criticality: 5, estimated_duration_hours: 10, demand: { blankets: 70, portable_heaters: 6 } },
    { name: "Hostel B", occupants_affected: 90, disruption_severity: 4, occupant_vulnerability: 3, facility_criticality: 4, estimated_duration_hours: 8, demand: { blankets: 55, portable_heaters: 5 } },
    { name: "Library", occupants_affected: 45, disruption_severity: 3, occupant_vulnerability: 2, facility_criticality: 3, estimated_duration_hours: 5, demand: { blankets: 20, portable_heaters: 2 } }
  ]
};

const scenarioOptions = [
  { value: "cold_wave", label: "Sudden Cold Wave" },
  { value: "heating_failure", label: "Hostel Heating Failure" },
  { value: "hot_water_failure", label: "Hot-Water System Breakdown" }
];

function RiskBadge({ level }) {
  return (
    <span className={`risk-badge ${(level || "Low").toLowerCase()}`}>
      {level || "Not classified"}
    </span>
  );
}

export default function App() {
  const [scenario, setScenario] = useState(starter);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [apiUrl, setApiUrl] = useState("https://winterwise.onrender.com");

  const totalPeople = useMemo(
    () => scenario.buildings.reduce((sum, b) => sum + Number(b.occupants_affected || 0), 0),
    [scenario]
  );

  const updateInventory = (key, value) =>
    setScenario(s => ({
      ...s,
      inventory: {
        ...s.inventory,
        [key]: Math.max(0, Number(value) || 0)
      }
    }));

  const updateBuilding = (index, key, value) =>
    setScenario(s => ({
      ...s,
      buildings: s.buildings.map((b, i) =>
        i === index
          ? {
              ...b,
              [key]: Math.min(
                ["disruption_severity", "occupant_vulnerability", "facility_criticality"].includes(key)
                  ? 5
                  : Infinity,
                Math.max(0, Number(value) || 0)
              )
            }
          : b
      )
    }));

  const updateDemand = (index, key, value) =>
    setScenario(s => ({
      ...s,
      buildings: s.buildings.map((b, i) =>
        i === index
          ? {
              ...b,
              demand: {
                ...b.demand,
                [key]: Math.max(0, Number(value) || 0)
              }
            }
          : b
      )
    }));

  async function runSimulation() {
    setBusy(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch(
        `${apiUrl.replace(/\/$/, "")}/api/simulate`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(scenario)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Simulation request failed.");
      }

      setResult(data);
    } catch (e) {
      setError(
        `${e.message}. Check that the Python API is running and the API URL is correct.`
      );
    } finally {
      setBusy(false);
    }
  }

  const unmet = useMemo(
    () =>
      result
        ? result.total_unmet_demand
          ? result.total_unmet_demand.blankets + result.total_unmet_demand.portable_heaters
          : 0
        : 0,
    [result]
  );

async function viewHistoryReport(id) {
  try {
    const response = await fetch(
      `${apiUrl.replace(/\/$/, "")}/api/history/${id}`
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Could not load saved report.");
    }

    setResult(data.result);

    setTimeout(() => {
      document.getElementById("results")?.scrollIntoView({
        behavior: "smooth"
      });
    }, 100);
  } catch (err) {
    setError(err.message);
  }
}

  function resetExample() {
    setScenario(starter);
    setResult(null);
    setError("");
  }

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon">â„</div>
          <div>
            <h2>WinterWise</h2>
            <span>Response Intelligence</span>
          </div>
        </div>

        <p className="sidebar-label">WORKSPACE</p>
        <a className="nav-item active" href="#overview">â–¦ Dashboard</a>
        <a className="nav-item" href="#setup">âŒ˜ Simulation Setup</a>
        <a className="nav-item" href="#results">â—ˆ Results & Allocation</a>
        <a className="nav-item" href="#history">â—· Simulation History</a>
        <a className="nav-item" href="#compare">
  â‡„ Compare Simulations
</a>

        <div className="sidebar-bottom">
          <div className="sidebar-status">
            <span className="status-dot"></span>
            Local demo mode
          </div>
          <p>WinterWise Prototype<br />Campus preparedness planning</p>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="breadcrumb">WORKSPACE / DASHBOARD</p>
            <h1>Campus Cold-Spell Intelligence</h1>
          </div>
          <span className="demo-badge">DEMO Â· SYNTHETIC DATA</span>
        </header>

        <section className="welcome-section" id="overview">
          <div>
            <span className="eyebrow">WINTER DISRUPTION PLANNING</span>
            <h2>Prepare smarter.<br /><span>Respond with priority.</span></h2>
            <p>
              Model campus winter disruptions, assess illustrative risk,
              prioritize affected buildings and review resource distribution.
            </p>
          </div>

          <div className="welcome-steps">
            <div><span>01</span><p><b>Model</b><small>Define a disruption</small></p></div>
            <div><span>02</span><p><b>Prioritize</b><small>Assess simulated risk</small></p></div>
            <div><span>03</span><p><b>Allocate</b><small>Review resource shortages</small></p></div>
          </div>
        </section>

        <section className="overview-grid">
          <div className="overview-card">
            <span className="card-icon blue">âŒ‚</span>
            <p>Buildings monitored</p>
            <strong>{scenario.buildings.length}</strong>
            <small>Campus locations</small>
          </div>

          <div className="overview-card">
            <span className="card-icon purple">â™™</span>
            <p>People affected</p>
            <strong>{result ? result.total_occupants_affected : totalPeople}</strong>
            <small>{result ? "Simulation result" : "Current estimate"}</small>
          </div>

          <div className="overview-card">
            <span className="card-icon green">â–¤</span>
            <p>Blankets remaining</p>
            <strong>{result ? result.inventory.remaining.blankets : scenario.inventory.blankets}</strong>
            <small>Available inventory</small>
          </div>

          <div className="overview-card">
            <span className="card-icon orange">â™¨</span>
            <p>Heaters remaining</p>
            <strong>{result ? result.inventory.remaining.portable_heaters : scenario.inventory.portable_heaters}</strong>
            <small>Available inventory</small>
          </div>
        </section>

        <section className="section-heading" id="setup">
          <div>
            <span className="eyebrow">CONFIGURATION</span>
            <h2>Simulation setup</h2>
            <p>Configure the disruption and available campus resources.</p>
          </div>
          <button className="secondary-button" onClick={resetExample}>
            â†» Reset example
          </button>
        </section>

        <section className="setup-grid">
          <div className="dashboard-card inventory-card">
            <div className="card-heading">
              <div>
                <h3>Resource inventory</h3>
                <p>Available emergency resources</p>
              </div>
              <span className="heading-icon">â–¤</span>
            </div>

            <label>
              Scenario name
              <input
                value={scenario.scenario_name}
                onChange={e =>
                  setScenario(s => ({ ...s, scenario_name: e.target.value }))
                }
              />
            </label>

            <label>
              Winter disruption scenario
              <select
                value={scenario.scenario_type}
                onChange={e =>
                  setScenario(s => ({ ...s, scenario_type: e.target.value }))
                }
              >
                {scenarioOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Available blankets
              <input
                type="number"
                min="0"
                step="1"
                value={scenario.inventory.blankets}
                onChange={e => updateInventory("blankets", e.target.value)}
              />
            </label>

            <label>
              Portable heaters
              <input
                type="number"
                min="0"
                step="1"
                value={scenario.inventory.portable_heaters}
                onChange={e => updateInventory("portable_heaters", e.target.value)}
              />
            </label>

            <div className="inventory-note">
              Resources are allocated according to the simulated building priority ranking.
            </div>
          </div>

          <div className="dashboard-card buildings-card">
            <div className="card-heading">
              <div>
                <h3>Campus buildings & demand</h3>
                <p>Edit affected populations, risk factors and resource requirements.</p>
              </div>
              <span className="location-count">{scenario.buildings.length} LOCATIONS</span>
            </div>

            {scenario.buildings.map((b, i) => (
              <article className="building-card" key={b.name}>
                <div className="building-heading">
                  <div className="building-symbol">âŒ‚</div>
                  <div>
                    <h4>{b.name}</h4>
                    <span>{b.occupants_affected} people affected</span>
                  </div>
                </div>

                <div className="building-fields">
                  <label>
                    People affected
                    <input type="number" min="0" step="1" value={b.occupants_affected}
                      onChange={e => updateBuilding(i, "occupants_affected", e.target.value)} />
                  </label>

                  <label>
                    Severity (0â€“5)
                    <input type="number" min="0" max="5" step="0.5" value={b.disruption_severity}
                      onChange={e => updateBuilding(i, "disruption_severity", e.target.value)} />
                  </label>

                  <label>
                    Vulnerability (0â€“5)
                    <input type="number" min="0" max="5" step="0.5" value={b.occupant_vulnerability}
                      onChange={e => updateBuilding(i, "occupant_vulnerability", e.target.value)} />
                  </label>

                  <label>
                    Facility criticality (0â€“5)
                    <input type="number" min="0" max="5" step="0.5" value={b.facility_criticality}
                      onChange={e => updateBuilding(i, "facility_criticality", e.target.value)} />
                  </label>

                  <label>
                    Duration (hours)
                    <input type="number" min="0" step="1" value={b.estimated_duration_hours}
                      onChange={e => updateBuilding(i, "estimated_duration_hours", e.target.value)} />
                  </label>

                  <label>
                    Blankets needed
                    <input type="number" min="0" step="1" value={b.demand.blankets}
                      onChange={e => updateDemand(i, "blankets", e.target.value)} />
                  </label>

                  <label>
                    Heaters needed
                    <input type="number" min="0" step="1" value={b.demand.portable_heaters}
                      onChange={e => updateDemand(i, "portable_heaters", e.target.value)} />
                  </label>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="simulation-bar">
          <div>
            <span className="eyebrow">READY TO SIMULATE?</span>
            <h3>Run your campus response drill</h3>
            <p>Connects to your locally running Python API.</p>
            <label className="api-field">
              API URL
              <input value={apiUrl} onChange={e => setApiUrl(e.target.value)} />
            </label>
          </div>

          <button className="run-button" onClick={runSimulation} disabled={busy}>
            {busy ? "Running simulation..." : "â–¶ Run Simulation"}
          </button>
        </section>

        {error && <div className="error-message">âš  {error}</div>}

        {result && (
          <section className="results-section" id="results" aria-live="polite">
            <div className="section-heading">
              <div>
                <span className="eyebrow">SIMULATION OUTPUT</span>
                <h2>{result.scenario_name}</h2>
                <p>{result.scenario_description}</p>
              </div>
              <span className="result-status">â— RESULTS READY</span>
            </div>

            <div className="dashboard-card risk-summary">
              <div className="card-heading">
                <div>
                  <h3>Campus risk summary</h3>
                  <p>Distribution of simulated building risk classifications</p>
                </div>
              </div>

              <div className="risk-summary-grid">
                {["Critical", "High", "Moderate", "Low"].map(level => (
                  <div className="risk-summary-item" key={level}>
                    <RiskBadge level={level} />
                    <strong>{result.risk_summary?.[level] ?? 0}</strong>
                    <small>Buildings</small>
                  </div>
                ))}
              </div>
            </div>

            <div className="overview-grid result-metrics">
              <div className="overview-card">
                <p>People affected</p>
                <strong>{result.total_occupants_affected}</strong>
                <small>Across listed buildings</small>
              </div>

              <div className="overview-card">
                <p>Blankets remaining</p>
                <strong>{result.inventory.remaining.blankets}</strong>
                <small>Of {result.inventory.initial.blankets} available</small>
              </div>

              <div className="overview-card">
                <p>Heaters remaining</p>
                <strong>{result.inventory.remaining.portable_heaters}</strong>
                <small>Of {result.inventory.initial.portable_heaters} available</small>
              </div>

              <div className="overview-card">
                <p>Unmet resource units</p>
                <strong>{unmet}</strong>
                <small>Combined resource shortfall</small>
              </div>
            </div>

            <div className="dashboard-card shortage-card">
              <div className="card-heading">
                <div>
                  <h3>Resource shortage analysis</h3>
                  <p>Additional resources required to meet all illustrative demand.</p>
                </div>
              </div>

              <div className="shortage-grid">
                <div>
                  <span>Blankets unmet</span>
                  <strong>{result.total_unmet_demand?.blankets ?? 0}</strong>
                </div>
                <div>
                  <span>Heaters unmet</span>
                  <strong>{result.total_unmet_demand?.portable_heaters ?? 0}</strong>
                </div>
              </div>
            </div>

            <div className="dashboard-card allocation-card">
              <div className="card-heading">
                <div>
                  <h3>Priority ranking & resource allocation</h3>
                  <p>Higher scores indicate higher simulated priority, not a validated safety risk.</p>
                </div>
              </div>

              {result.results.map(r => (
                <article className="allocation-row" key={r.name}>
                  <div className="rank-number">#{r.rank}</div>

                  <div className="allocation-content">
                    <div className="allocation-title">
                      <h4>{r.name}</h4>
                      <strong>{r.priority_score.toFixed(1)} / 100</strong>
                    </div>

                    <div className="allocation-risk-line">
                      <RiskBadge level={r.risk_level} />
                      <span>{r.occupants_affected} people affected</span>
                    </div>

                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${Math.max(0, Math.min(100, r.priority_score))}%`
                        }}
                      />
                    </div>

                    <p className="allocation-explanation">{r.explanation}</p>

                    <div className="allocation-details">
                      <span>
                        Blankets: <b>{r.allocated.blankets}</b>
                        <small> Â· {r.unmet_demand.blankets} unmet</small>
                      </span>
                      <span>
                        Heaters: <b>{r.allocated.portable_heaters}</b>
                        <small> Â· {r.unmet_demand.portable_heaters} unmet</small>
                      </span>
                    </div>

                    <details className="priority-details">
                      <summary>Understand this priority score</summary>
                      <ul>
                        {r.priority_drivers.map(x => <li key={x}>{x}</li>)}
                      </ul>
                    </details>

                    <div className="recommendation-box">
                      <b>Recommended review actions</b>
                      <ul>
                        {(r.recommendations || []).map((action, index) => (
                          <li key={index}>{action}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="review-notice">
              <strong>Human review required</strong>
              <p>{result.notice}</p>
              <small>
                Scores are illustrative planning indicators, not validated predictions
                or real-world safety assessments. These are not official safety recommendations.
              </small>
            </div>
          </section>
        )}
        {result && <Analytics result={result} />}
        <History
  apiUrl={apiUrl.replace(/\/$/, "")}
  onView={viewHistoryReport}
/>
<Compare apiUrl={apiUrl.replace(/\/$/, "")} />
        <footer className="page-footer">
          <b>WINTERWISE</b> Â· Campus Cold-Spell Response Intelligence
          <span>Prototype Â· Synthetic data Â· Human review required</span>
        </footer>
      </main>
    </div>
  );
}
