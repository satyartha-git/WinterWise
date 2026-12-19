import { useEffect, useState } from "react";

export default function Compare({ apiUrl }) {
  const [history, setHistory] = useState([]);
  const [firstId, setFirstId] = useState("");
  const [secondId, setSecondId] = useState("");
  const [firstReport, setFirstReport] = useState(null);
  const [secondReport, setSecondReport] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${apiUrl}/api/history`)
      .then((response) => {
        if (!response.ok) throw new Error("Could not load history.");
        return response.json();
      })
      .then(setHistory)
      .catch((err) => setError(err.message));
  }, [apiUrl]);

  async function compareReports() {
    setError("");
    setFirstReport(null);
    setSecondReport(null);

    if (!firstId || !secondId) {
      setError("Please select both simulations.");
      return;
    }

    if (firstId === secondId) {
      setError("Please select two different simulations.");
      return;
    }

    try {
      const [response1, response2] = await Promise.all([
        fetch(`${apiUrl}/api/history/${firstId}`),
        fetch(`${apiUrl}/api/history/${secondId}`)
      ]);

      if (!response1.ok || !response2.ok) {
        throw new Error("Could not retrieve both reports.");
      }

      const [data1, data2] = await Promise.all([
        response1.json(),
        response2.json()
      ]);

      setFirstReport(data1);
      setSecondReport(data2);
    } catch (err) {
      setError(err.message);
    }
  }

  function getMetric(report, key) {
    return report?.result?.[key] ?? 0;
  }

  function getUnmet(report, key) {
    return report?.result?.total_unmet_demand?.[key] ?? 0;
  }

  function getRisk(report, key) {
    return report?.result?.risk_summary?.[key] ?? 0;
  }

  const metrics = [
    {
      label: "People affected",
      first: getMetric(firstReport, "total_occupants_affected"),
      second: getMetric(secondReport, "total_occupants_affected")
    },
    {
      label: "Blankets remaining",
      first: firstReport?.result?.inventory?.remaining?.blankets ?? 0,
      second: secondReport?.result?.inventory?.remaining?.blankets ?? 0
    },
    {
      label: "Heaters remaining",
      first: firstReport?.result?.inventory?.remaining?.portable_heaters ?? 0,
      second: secondReport?.result?.inventory?.remaining?.portable_heaters ?? 0
    },
    {
      label: "Unmet blankets",
      first: getUnmet(firstReport, "blankets"),
      second: getUnmet(secondReport, "blankets")
    },
    {
      label: "Unmet heaters",
      first: getUnmet(firstReport, "portable_heaters"),
      second: getUnmet(secondReport, "portable_heaters")
    }
  ];

  const riskLevels = ["Critical", "High", "Moderate", "Low"];

  return (
    <section className="compare-section" id="compare">
      <span className="eyebrow">ANALYSIS TOOL</span>
      <h2>Compare Simulations</h2>
      <p>Compare the outcomes of two saved campus scenarios.</p>

      <div className="compare-selectors">
        <label>
          First simulation
          <select value={firstId} onChange={e => setFirstId(e.target.value)}>
            <option value="">Select simulation</option>
            {history.map(item => (
              <option key={item.id} value={item.id}>
                #{item.id} — {item.scenario_name}
              </option>
            ))}
          </select>
        </label>

        <label>
          Second simulation
          <select value={secondId} onChange={e => setSecondId(e.target.value)}>
            <option value="">Select simulation</option>
            {history.map(item => (
              <option key={item.id} value={item.id}>
                #{item.id} — {item.scenario_name}
              </option>
            ))}
          </select>
        </label>

        <button className="run-button" onClick={compareReports}>
          Compare Now
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {firstReport && secondReport && (
        <div className="dashboard-card">
          <h3>Comparison Results</h3>

          <div className="comparison-table">
            <table>
              <thead>
                <tr>
                  <th>Metric</th>
                  <th>{firstReport.scenario_name}</th>
                  <th>{secondReport.scenario_name}</th>
                </tr>
              </thead>

              <tbody>
                {metrics.map(metric => (
                  <tr key={metric.label}>
                    <td>{metric.label}</td>
                    <td>{metric.first}</td>
                    <td>{metric.second}</td>
                  </tr>
                ))}

                {riskLevels.map(level => (
                  <tr key={level}>
                    <td>{level} buildings</td>
                    <td>{getRisk(firstReport, level)}</td>
                    <td>{getRisk(secondReport, level)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="comparison-note">
            These are comparisons of synthetic simulation results.
            They do not represent validated real-world risk predictions.
          </p>
        </div>
      )}
    </section>
  );
}