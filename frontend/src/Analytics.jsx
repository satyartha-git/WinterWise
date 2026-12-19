import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

const RISK_COLORS = {
  Critical: "#dc2626",
  High: "#ea580c",
  Moderate: "#eab308",
  Low: "#16a34a",
};

export default function Analytics({ result }) {
  if (!result || !result.results) {
    return <p>Run a simulation to view analytics.</p>;
  }

  const buildings = result.results;

  const riskData = ["Critical", "High", "Moderate", "Low"].map(
    (level) => ({
      name: level,
      value: buildings.filter(
        (building) => building.risk_level === level
      ).length,
    })
  );

  const allocationData = buildings.map((building) => ({
    name: building.name || building.building_name,
    Blankets: building.allocated?.blankets || 0,
    Heaters: building.allocated?.portable_heaters || 0,
  }));

  const priorityData = buildings.map((building) => ({
    name: building.name || building.building_name,
    Score: Number(building.priority_score || 0),
  }));

  const totalPeopleAffected =
    Number(result.total_occupants_affected || 0);

  const totalBlanketsAllocated = buildings.reduce(
    (sum, building) =>
      sum + Number(building.allocated?.blankets || 0),
    0
  );

  const totalHeatersAllocated = buildings.reduce(
    (sum, building) =>
      sum + Number(building.allocated?.portable_heaters || 0),
    0
  );

  const totalBlanketsUnmet = Number(
    result.total_unmet_demand?.blankets || 0
  );

  const totalHeatersUnmet = Number(
    result.total_unmet_demand?.portable_heaters || 0
  );

  const resourceComparison = [
    {
      name: "Blankets",
      Demand: totalBlanketsAllocated + totalBlanketsUnmet,
      Available: Number(result.inventory.initial.blankets),
    },
    {
      name: "Portable Heaters",
      Demand: totalHeatersAllocated + totalHeatersUnmet,
      Available: Number(result.inventory.initial.portable_heaters),
    },
  ];

  return (
    <section className="analytics-section">
      <h2>Interactive Analytics</h2>
      <p>
        Visual insights from the current winter-response simulation.
      </p>

      <div className="analytics-metrics">
        <div className="analytics-card">
          <h3>People Affected</h3>
          <strong>{totalPeopleAffected}</strong>
        </div>

        <div className="analytics-card">
          <h3>Blankets Allocated</h3>
          <strong>{totalBlanketsAllocated}</strong>
        </div>

        <div className="analytics-card">
          <h3>Heaters Allocated</h3>
          <strong>{totalHeatersAllocated}</strong>
        </div>
      </div>

      <div className="analytics-grid">

        <div className="analytics-card chart-card">
          <h3>Campus Risk Distribution</h3>

          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={riskData}
                dataKey="value"
                nameKey="name"
                outerRadius={95}
                label
              >
                {riskData.map((entry) => (
                  <Cell
                    key={entry.name}
                    fill={RISK_COLORS[entry.name]}
                  />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="analytics-card chart-card">
          <h3>Resource Allocation by Building</h3>

          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={allocationData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="Blankets" fill="#2563eb" />
              <Bar dataKey="Heaters" fill="#0d9488" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="analytics-card chart-card">
          <h3>Building Priority Scores</h3>

          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={priorityData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Bar dataKey="Score" fill="#6366f1" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="analytics-card chart-card">
          <h3>Resource Demand vs Available Inventory</h3>

          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={resourceComparison}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="Demand" fill="#ea580c" />
              <Bar dataKey="Available" fill="#2563eb" />
            </BarChart>
          </ResponsiveContainer>
        </div>

      </div>
    </section>
  );
}