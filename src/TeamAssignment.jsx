import { recommendTeam } from "./assignment";

function TeamAssignment({ incidents = [], teams = [], assignments = {}, onAssign }) {
  const availableCount = teams.filter((team) => team.status === "Available").length;
  const assignedCount = Object.keys(assignments).length;

  const getAssignedTeam = (incidentId) => {
    const assignedId = assignments[incidentId];
    return teams.find((team) => team.id === assignedId) || null;
  };

  return (
    <div className="team-assignment-page">
      <section className="stats-grid" style={{ marginBottom: "20px" }}>
        <div className="stat-card">
          <div className="stat-label">Total Response Teams</div>
          <div className="stat-value">{teams.length}</div>
          <div className="stat-subtitle">Registered demo teams</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Available Teams</div>
          <div className="stat-value">{availableCount}</div>
          <div className="stat-subtitle">Ready for deployment</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Assigned Incidents</div>
          <div className="stat-value">{assignedCount}</div>
          <div className="stat-subtitle">Assigned in this session</div>
        </div>
      </section>

      <section className="panel" style={{ marginBottom: "20px" }}>
        <div className="panel-heading">
          <div>
            <h3>Response Team Availability</h3>
            <p>Skills and current availability of demo teams</p>
          </div>
        </div>
        <div className="teams-grid teams-page-grid">
          {teams.map((team) => (
            <div className="team-card large-team-card" key={team.id}>
              <div className="team-icon">🚑</div>
              <div className="team-info">
                <strong>{team.name}</strong>
                <span>{(team.specialization || []).join(" • ")}</span>
                <span>{team.members} members · {team.location}</span>
              </div>
              <span className={`team-status ${team.status === "Available" ? "team-available" : "team-busy"}`}>
                {team.status}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>Smart Incident-to-Team Matching</h3>
            <p>FloodLens recommends a team based on incident details and team skills.</p>
          </div>
        </div>

        {incidents.length === 0 ? (
          <p className="empty-table">No incidents are available for assignment.</p>
        ) : (
          <div className="table-wrapper">
            <table className="incident-table">
              <thead>
                <tr>
                  <th>Incident</th>
                  <th>Priority</th>
                  <th>Recommended Team</th>
                  <th>Assignment Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {incidents.map((incident, index) => {
                  const incidentId = incident.id ?? incident._id ?? index;
                  const assignedTeam = getAssignedTeam(incidentId);
                  const recommendation = assignedTeam || recommendTeam(incident, teams);
                  const isAssigned = Boolean(assignedTeam);

                  return (
                    <tr key={incidentId}>
                      <td>
                        <div className="incident-name">{incident.title || incident.type || "Incident"}</div>
                        <div className="incident-id">{incidentId} · {incident.location || "Location not provided"}</div>
                      </td>
                      <td>
                        <span className={`badge ${incident.priority ? `priority-${incident.priority.toLowerCase()}` : "priority-low"}`}>
                          {incident.priority || "Unspecified"}
                        </span>
                      </td>
                      <td>
                        {recommendation ? (
                          <>
                            <strong>{recommendation.name}</strong>
                            <div className="incident-id">{(recommendation.specialization || []).join(", ")}</div>
                          </>
                        ) : "No available team"}
                      </td>
                      <td>
                        {isAssigned ? (
                          <span className="team-status team-busy">Assigned</span>
                        ) : (
                          <span className="team-status team-available">Unassigned</span>
                        )}
                      </td>
                      <td>
                        <button
                          className="small-button"
                          type="button"
                          disabled={!recommendation || isAssigned}
                          onClick={() => onAssign?.(incidentId, recommendation)}
                        >
                          {isAssigned ? "Assigned" : recommendation ? "Assign Team" : "Unavailable"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <p style={{ color: "#64748b", fontSize: "13px", marginTop: "12px" }}>
        Prototype note: these are sample teams and assignments. Assignment changes are held in React state and reset when the page is refreshed.
      </p>
    </div>
  );
}

export default TeamAssignment;
