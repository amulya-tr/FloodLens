import { useMemo, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  ZoomControl,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./FloodMap.css";

const MYSURU_CENTER = [12.2958, 76.6394];

const DEMO_LOCATIONS = [
  [12.3048, 76.6392],
  [12.3074, 76.6248],
  [12.2924, 76.6321],
  [12.2818, 76.6461],
  [12.3001, 76.6535],
  [12.2875, 76.6218],
  [12.3121, 76.6473],
  [12.2799, 76.6352],
];

function getPriorityColor(priority, status) {
  if (status === "Resolved") return "#16a34a";

  switch (String(priority || "").toLowerCase()) {
    case "critical":
      return "#dc2626";
    case "high":
      return "#f97316";
    case "medium":
      return "#eab308";
    default:
      return "#2563eb";
  }
}

function createIncidentIcon(color) {
  return L.divIcon({
    className: "flood-marker-container",
    html: `
      <div class="flood-marker" style="background:${color}">
        <div class="flood-marker-inner"></div>
      </div>
    `,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
  });
}

function getCoordinates(incident, index) {
  const latitude =
    incident.latitude ??
    incident.lat ??
    incident.coordinates?.[0];

  const longitude =
    incident.longitude ??
    incident.lng ??
    incident.lon ??
    incident.coordinates?.[1];

  if (
    latitude !== undefined &&
    longitude !== undefined &&
    Number.isFinite(Number(latitude)) &&
    Number.isFinite(Number(longitude))
  ) {
    return [Number(latitude), Number(longitude)];
  }

  // Temporary approximate demo locations around Mysuru.
  return DEMO_LOCATIONS[index % DEMO_LOCATIONS.length];
}

export default function FloodMap({ incidents = [] }) {
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [selectedIncident, setSelectedIncident] = useState(null);

  const mappedIncidents = useMemo(() => {
    return incidents.map((incident, index) => ({
      ...incident,
      mapPosition: getCoordinates(incident, index),
    }));
  }, [incidents]);

  const filteredIncidents = mappedIncidents.filter((incident) => {
    if (priorityFilter === "All") return true;

    if (priorityFilter === "Resolved") {
      return incident.status === "Resolved";
    }

    return (
      String(incident.priority || "").toLowerCase() ===
      priorityFilter.toLowerCase()
    );
  });

  return (
    <div className="flood-map-page">
      <div className="flood-map-header">
        <div>
          <h2>Flood Incident Map</h2>
          <p>
            Geographic view of reported emergencies and response activity.
          </p>
        </div>

        <div className="flood-map-count">
          <span className="flood-map-count-number">
            {filteredIncidents.length}
          </span>
          <span>Incidents displayed</span>
        </div>
      </div>

      <div className="flood-map-filters">
        <span className="flood-map-filter-label">Filter:</span>

        {["All", "Critical", "High", "Medium", "Low", "Resolved"].map(
          (filter) => (
            <button
              key={filter}
              type="button"
              className={`flood-map-filter-button ${
                priorityFilter === filter ? "active" : ""
              }`}
              onClick={() => {
                setPriorityFilter(filter);
                setSelectedIncident(null);
              }}
            >
              {filter}
            </button>
          )
        )}
      </div>

      <div className="flood-map-container">
        <MapContainer
          center={MYSURU_CENTER}
          zoom={13}
          scrollWheelZoom={true}
          zoomControl={false}
          className="flood-leaflet-map"
        >
          <ZoomControl position="topright" />

          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {filteredIncidents.map((incident, index) => {
            const color = getPriorityColor(
              incident.priority,
              incident.status
            );

            return (
              <Marker
                key={incident.id ?? incident._id ?? index}
                position={incident.mapPosition}
                icon={createIncidentIcon(color)}
                eventHandlers={{
                  click: () => setSelectedIncident(incident),
                }}
              >
                <Popup>
                  <div className="flood-map-popup">
                    <strong>
                      {incident.title || incident.name || "Incident Report"}
                    </strong>

                    <p>
                      <b>Location:</b>{" "}
                      {incident.location || "Unknown location"}
                    </p>

                    <p>
                      <b>Priority:</b>{" "}
                      {incident.priority || "Low"}
                    </p>

                    <p>
                      <b>Status:</b>{" "}
                      {incident.status || "Pending"}
                    </p>

                    <p>
                      <b>Type:</b>{" "}
                      {incident.type || incident.category || "General"}
                    </p>

                    {incident.description && (
                      <p>
                        <b>Description:</b> {incident.description}
                      </p>
                    )}
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </div>

      <div className="flood-map-legend">
        <span className="legend-title">Priority Legend</span>

        {[
          ["Critical", "#dc2626"],
          ["High", "#f97316"],
          ["Medium", "#eab308"],
          ["Low", "#2563eb"],
          ["Resolved", "#16a34a"],
        ].map(([label, color]) => (
          <div className="legend-item" key={label}>
            <span
              className="legend-dot"
              style={{ backgroundColor: color }}
            />
            {label}
          </div>
        ))}
      </div>

      {selectedIncident && (
        <div className="flood-map-selected">
          <div>
            <strong>
              {selectedIncident.title || "Selected Incident"}
            </strong>
            <p>
              {selectedIncident.location || "Location unavailable"}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setSelectedIncident(null)}
          >
            Close
          </button>
        </div>
      )}
    </div>
  );
}