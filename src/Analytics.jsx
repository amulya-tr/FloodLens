
import React from "react";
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

function Analytics({ incidents = [] }) {
  const safeIncidents = Array.isArray(incidents) ? incidents : [];
const [searchTerm, setSearchTerm] = React.useState("");
const [statusFilter, setStatusFilter] = React.useState("All");

const filteredIncidents = safeIncidents.filter((incident) => {
  const search = searchTerm.toLowerCase();

  const matchesSearch =
    String(incident.title || incident.name || "")
      .toLowerCase()
      .includes(search) ||
    String(incident.location || "")
      .toLowerCase()
      .includes(search) ||
    String(incident.type || incident.category || "")
      .toLowerCase()
      .includes(search);

  const status = String(incident.status || "").toLowerCase();

  const matchesStatus =
    statusFilter === "All" ||
    (statusFilter === "Pending" && !status.includes("progress") && !status.includes("resolved") && !status.includes("active")) ||
    (statusFilter === "In Progress" && (status.includes("progress") || status.includes("active"))) ||
    (statusFilter === "Resolved" && (status.includes("resolved") || status.includes("completed")));

  return matchesSearch && matchesStatus;
});
  const normalize = (value) =>
    String(value || "").trim().toLowerCase();

  // Priority statistics
  const priorityCounts = {
    Critical: 0,
    High: 0,
    Medium: 0,
    Low: 0,
  };

  safeIncidents.forEach((incident) => {
    const priority = normalize(incident.priority);

    if (priority.includes("critical")) priorityCounts.Critical++;
    else if (priority.includes("high")) priorityCounts.High++;
    else if (priority.includes("medium")) priorityCounts.Medium++;
    else if (priority.includes("low")) priorityCounts.Low++;
  });

  const priorityData = Object.entries(priorityCounts).map(
    ([name, value]) => ({ name, value })
  );

  // Status statistics
  const statusCounts = {
    Pending: 0,
    "In Progress": 0,
    Resolved: 0,
  };

  safeIncidents.forEach((incident) => {
    const status = normalize(incident.status);

    if (status.includes("resolved") || status.includes("completed")) {
      statusCounts.Resolved++;
    } else if (
      status.includes("progress") ||
      status.includes("active")
    ) {
      statusCounts["In Progress"]++;
    } else {
      statusCounts.Pending++;
    }
  });

  const statusData = Object.entries(statusCounts).map(
    ([name, value]) => ({ name, value })
  );

  // Incident type statistics
  const typeCounts = {};

  safeIncidents.forEach((incident) => {
    const type =
      incident.type ||
      incident.category ||
      incident.incidentType ||
      "Other";

    typeCounts[type] = (typeCounts[type] || 0) + 1;
  });

  const typeData = Object.entries(typeCounts)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  // CSV Export
  const exportCSV = () => {
    const headers = [
      "Incident ID",
      "Title",
      "Location",
      "Type",
      "Priority",
      "Status",
      "People Affected",
      "People Trapped",
      "Medical Required",
      "Description",
      "Reported Time",
      "Assigned Team",
    ];

    const rows = safeIncidents.map((incident) => [
      incident.id ?? "",
      incident.title ?? incident.name ?? "",
      incident.location ?? "",
      incident.type ?? incident.category ?? "",
      incident.priority ?? "",
      incident.status ?? "",
      incident.peopleAffected ?? incident.people ?? "",
      incident.trapped ?? incident.peopleTrapped ?? "",
      incident.medicalRequired ?? incident.medical ?? "",
      incident.description ?? "",
      incident.time ?? incident.createdAt ?? "",
      incident.assignedTeam?.name ??
        incident.assignedTeam ??
        incident.team ??
        "",
    ]);

    const escapeCSV = (value) => {
      const text = String(value ?? "");
      return `"${text.replace(/"/g, '""')}"`;
    };

    const csvContent = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "FloodLens_Incident_Report.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  const total = safeIncidents.length;

  const critical = priorityCounts.Critical;
  const high = priorityCounts.High;
  const resolved = statusCounts.Resolved;
  const pending = statusCounts.Pending;
  const inProgress = statusCounts["In Progress"];

  const COLORS = ["#ef4444", "#f97316", "#eab308", "#22c55e"];

  const cardStyle = {
    background: "#ffffff",
    border: "1px solid #e5e7eb",
    borderRadius: "14px",
    padding: "20px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
  };

  const headingStyle = {
    fontSize: "18px",
    fontWeight: "700",
    color: "#111827",
    marginBottom: "18px",
  };

  const statCards = [
    {
      title: "Total Incidents",
      value: total,
      color: "#2563eb",
      icon: "📋",
    },
    {
      title: "Critical Incidents",
      value: critical,
      color: "#dc2626",
      icon: "🚨",
    },
    {
      title: "Active Incidents",
      value: pending + inProgress,
      color: "#ea580c",
      icon: "⚠️",
    },
    {
      title: "Resolved Incidents",
      value: resolved,
      color: "#16a34a",
      icon: "✅",
    },
  ];

  return (
    <div
      style={{
        width: "100%",
        padding: "10px 0",
        color: "#111827",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "15px",
          marginBottom: "25px",
        }}
      >
        <div>
          <h2 style={{ margin: 0, fontSize: "26px" }}>
            Incident Analytics
          </h2>

          <p style={{ color: "#6b7280", marginTop: "7px" }}>
            Disaster response overview and incident statistics
          </p>
        </div>

        <button
          onClick={exportCSV}
          style={{
            background: "#2563eb",
            color: "#ffffff",
            border: "none",
            borderRadius: "9px",
            padding: "12px 18px",
            fontWeight: "600",
            cursor: "pointer",
          }}
        >
          ⬇ Download CSV Report
        </button>
      </div>

      {/* Statistics cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "16px",
          marginBottom: "25px",
        }}
      >
        {statCards.map((card) => (
          <div
            key={card.title}
            style={{
              ...cardStyle,
              borderLeft: `5px solid ${card.color}`,
            }}
          >
            <div style={{ fontSize: "25px" }}>{card.icon}</div>

            <div
              style={{
                fontSize: "30px",
                fontWeight: "800",
                color: card.color,
                marginTop: "10px",
              }}
            >
              {card.value}
            </div>

            <div
              style={{
                color: "#6b7280",
                fontSize: "14px",
                marginTop: "5px",
              }}
            >
              {card.title}
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: "20px",
          marginBottom: "25px",
        }}
      >
        {/* Priority Pie Chart */}
        <div style={cardStyle}>
          <h3 style={headingStyle}>Priority Distribution</h3>

          {total === 0 ? (
            <p style={{ color: "#6b7280" }}>No incidents available yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={priorityData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={({ name, value }) =>
                    value > 0 ? `${name}: ${value}` : ""
                  }
                >
                  {priorityData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={COLORS[index]}
                    />
                  ))}
                </Pie>

                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Status Bar Chart */}
        <div style={cardStyle}>
          <h3 style={headingStyle}>Incident Status</h3>

          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={statusData}
              margin={{ top: 15, right: 15, left: 0, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" />

              <XAxis dataKey="name" />

              <YAxis allowDecimals={false} />

              <Tooltip />

              <Bar
                dataKey="value"
                name="Incidents"
                fill="#3b82f6"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Incident type chart */}
      <div style={cardStyle}>
        <h3 style={headingStyle}>Incidents by Type</h3>

        {typeData.length === 0 ? (
          <p style={{ color: "#6b7280" }}>No incident data available.</p>
        ) : (
          <ResponsiveContainer width="100%" height={320}>
            <BarChart
              data={typeData}
              margin={{ top: 15, right: 20, left: 0, bottom: 35 }}
            >
              <CartesianGrid strokeDasharray="3 3" />

              <XAxis
                dataKey="name"
                angle={-20}
                textAnchor="end"
                interval={0}
              />

              <YAxis allowDecimals={false} />

              <Tooltip />

              <Bar
                dataKey="value"
                name="Incidents"
                fill="#8b5cf6"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Priority Summary */}
      <div
        style={{
          ...cardStyle,
          marginTop: "25px",
        }}
      >
        <h3 style={headingStyle}>Priority Summary</h3>

        {Object.entries(priorityCounts).map(([name, value], index) => {
          const percentage =
            total > 0 ? Math.round((value / total) * 100) : 0;

          return (
            <div key={name} style={{ marginBottom: "18px" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "7px",
                  fontSize: "14px",
                }}
              >
                <strong>{name}</strong>
                <span>
                  {value} incidents ({percentage}%)
                </span>
              </div>

              <div
                style={{
                  height: "10px",
                  background: "#e5e7eb",
                  borderRadius: "10px",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    height: "100%",
                    width: `${percentage}%`,
                    background: COLORS[index],
                    borderRadius: "10px",
                    transition: "width 0.3s ease",
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Status Summary */}

{/* Detailed Incident Report Table */}

<div
  style={{
    ...cardStyle,
    marginTop: "25px",
    overflowX: "auto",
  }}
>
  <h3 style={headingStyle}>Detailed Incident Reports</h3>

  <div
    style={{
      display: "flex",
      gap: "12px",
      flexWrap: "wrap",
      marginBottom: "20px",
    }}
  >
    <input
      type="text"
      placeholder="Search incident or location..."
      value={searchTerm}
      onChange={(e) => setSearchTerm(e.target.value)}
      style={{
        padding: "11px",
        border: "1px solid #d1d5db",
        borderRadius: "8px",
        flex: "1",
        minWidth: "200px",
      }}
    />

    <select
      value={statusFilter}
      onChange={(e) => setStatusFilter(e.target.value)}
      style={{
        padding: "11px",
        border: "1px solid #d1d5db",
        borderRadius: "8px",
      }}
    >
      <option value="All">All Statuses</option>
      <option value="Pending">Pending</option>
      <option value="In Progress">In Progress</option>
      <option value="Resolved">Resolved</option>
    </select>
  </div>

  <p style={{ color: "#6b7280", marginBottom: "12px" }}>
    Showing {filteredIncidents.length} of {safeIncidents.length} incidents
  </p>

  <table
    style={{
      width: "100%",
      borderCollapse: "collapse",
      minWidth: "750px",
    }}
  >
    <thead>
      <tr style={{ background: "#f3f4f6" }}>
        {[
          "Incident",
          "Location",
          "Type",
          "Priority",
          "Status",
          "Assigned Team",
        ].map((heading) => (
          <th
            key={heading}
            style={{
              padding: "12px",
              textAlign: "left",
              borderBottom: "1px solid #e5e7eb",
              fontSize: "13px",
            }}
          >
            {heading}
          </th>
        ))}
      </tr>
    </thead>

    <tbody>
      {filteredIncidents.map((incident, index) => (
        <tr key={incident.id ?? index}>
          <td style={{ padding: "12px", borderBottom: "1px solid #eee" }}>
            {incident.title || incident.name || `Incident ${index + 1}`}
          </td>

          <td style={{ padding: "12px", borderBottom: "1px solid #eee" }}>
            {incident.location || "Unknown"}
          </td>

          <td style={{ padding: "12px", borderBottom: "1px solid #eee" }}>
            {incident.type || incident.category || "Other"}
          </td>

          <td style={{ padding: "12px", borderBottom: "1px solid #eee" }}>
            {incident.priority || "Unassigned"}
          </td>

          <td style={{ padding: "12px", borderBottom: "1px solid #eee" }}>
            {incident.status || "Pending"}
          </td>

          <td style={{ padding: "12px", borderBottom: "1px solid #eee" }}>
            {incident.assignedTeam?.name ||
              incident.assignedTeam ||
              incident.team ||
              "Not Assigned"}
          </td>
        </tr>
      ))}

      {filteredIncidents.length === 0 && (
        <tr>
          <td
            colSpan="6"
            style={{
              padding: "25px",
              textAlign: "center",
              color: "#6b7280",
            }}
          >
            No incidents found.
          </td>
        </tr>
      )}
    </tbody>
  </table>
</div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
          gap: "15px",
          marginTop: "25px",
        }}
      >
        {statusData.map((item, index) => (
          <div
            key={item.name}
            style={{
              ...cardStyle,
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontSize: "26px",
                fontWeight: "800",
                color: ["#f59e0b", "#3b82f6", "#16a34a"][index],
              }}
            >
              {item.value}
            </div>

            <div style={{ color: "#6b7280", marginTop: "6px" }}>
              {item.name}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Analytics;
