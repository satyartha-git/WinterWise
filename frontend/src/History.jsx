import { useEffect, useState } from "react";

export default function History({ apiUrl, onView }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadHistory() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${apiUrl}/api/history`);

      if (!response.ok) {
        throw new Error("Could not load simulation history.");
      }

      const data = await response.json();
      setHistory(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function deleteSimulation(id) {
    if (!window.confirm("Delete this simulation permanently?")) {
      return;
    }

    try {
      const response = await fetch(
        `${apiUrl}/api/history/${id}`,
        { method: "DELETE" }
      );

      if (!response.ok) {
        throw new Error("Deletion failed.");
      }

      await loadHistory();
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadHistory();
  }, [apiUrl]);

  return (
    <section className="history-section" id="history">
      <div className="section-heading">
        <div>
          <span className="eyebrow">DATABASE RECORDS</span>
          <h2>Simulation History</h2>
          <p>Review your previously saved winter-response simulations.</p>
        </div>

        <button className="secondary-button" onClick={loadHistory}>
          ↻ Refresh
        </button>
      </div>

      {loading && <p>Loading simulation history...</p>}
      {error && <div className="error-message">{error}</div>}

      {!loading && !error && history.length === 0 && (
        <div className="dashboard-card">
          No saved simulations found.
        </div>
      )}

      {history.map((item) => (
        <article className="history-card" key={item.id}>
          <div>
            <h3>{item.scenario_name}</h3>
            <p>Scenario: {item.scenario_type}</p>
            <p>People affected: {item.total_occupants}</p>
            <small>
              Saved: {new Date(item.created_at).toLocaleString()}
            </small>
          </div>

          <div className="history-actions">
            <button
              className="secondary-button"
              onClick={() => onView(item.id)}
            >
              View Report
            </button>

            <button
              className="delete-button"
              onClick={() => deleteSimulation(item.id)}
            >
              Delete
            </button>
          </div>
        </article>
      ))}
    </section>
  );
}