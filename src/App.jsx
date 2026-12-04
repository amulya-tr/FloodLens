import { useEffect, useMemo, useState } from "react";
import L from "leaflet";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "./App.css";
import teamsData from "./teams";
import TeamAssignment from "./TeamAssignment";
import Analytics from "./Analytics";

const initialIncidents = [
  {
    id: "FL-2041",
    title: "Road submerged near bridge",
    location: "Hebbal Main Road",
    type: "Road Block",
    priority: "Critical",
    status: "Pending",
    description: "Road is completely submerged. Vehicles cannot cross.",
    peopleAffected: "",
    trapped: "Unknown",
    medical: "Unknown",
    contact: "",
    time: new Date().toISOString(),
  },
  {
    id: "FL-2040",
    title: "Water entering residential homes",
    location: "Vijayanagar 2nd Stage",
    type: "Rescue Request",
    priority: "High",
    status: "In Progress",
    description: "Flood water is entering multiple houses.",
    peopleAffected: "5",
    trapped: "Yes",
    medical: "Unknown",
    contact: "",
    time: new Date().toISOString(),
  },
  {
    id: "FL-2039",
    title: "Tree fallen across road",
    location: "Hunsur Road",
    type: "Road Block",
    priority: "Medium",
    status: "Pending",
    description: "A fallen tree is blocking road traffic.",
    peopleAffected: "",
    trapped: "No",
    medical: "No",
    contact: "",
    time: new Date().toISOString(),
  },
  {
    id: "FL-2038",
    title: "Damaged bridge reported",
    location: "KRS Road Junction",
    type: "Infrastructure",
    priority: "Critical",
    status: "In Progress",
    description: "Bridge structure appears damaged.",
    peopleAffected: "",
    trapped: "Unknown",
    medical: "Unknown",
    contact: "",
    time: new Date().toISOString(),
  },
  {
    id: "FL-2037",
    title: "Medical assistance needed",
    location: "Nanjangud Road",
    type: "Medical",
    priority: "High",
    status: "Dispatched",
    description: "A resident requires medical assistance.",
    peopleAffected: "1",
    trapped: "No",
    medical: "Yes",
    contact: "",
    time: new Date().toISOString(),
  },
  {
    id: "FL-2036",
    title: "Water level rising",
    location: "Chamundi Hill Base",
    type: "Flood Warning",
    priority: "Medium",
    status: "Monitoring",
    description: "Water level is rising near the area.",
    peopleAffected: "",
    trapped: "Unknown",
    medical: "Unknown",
    contact: "",
    time: new Date().toISOString(),
  },
];

const teams = [
  {
    name: "Medical Team Alpha",
    type: "Medical",
    status: "Available",
    icon: "🏥",
  },
  {
    name: "Rescue Team Bravo",
    type: "Rescue",
    status: "On Mission",
    icon: "🚑",
  },
  {
    name: "Road Team Charlie",
    type: "Road Clearance",
    status: "Available",
    icon: "🚧",
  },
  {
    name: "Relief Team Delta",
    type: "Relief",
    status: "Available",
    icon: "📦",
  },
];

function getPriority(title, description, type) {
  const text = `${title} ${description} ${type}`.toLowerCase();

  const criticalKeywords = [
    "trapped",
    "drowning",
    "collapsed",
    "collapse",
    "bridge collapse",
    "people stuck",
    "life threatening",
    "missing child",
    "stranded",
    "urgent rescue",
    "rapidly rising",
    "washed away",
    "people trapped",
    "person trapped",
    "house collapse",
    "building collapse",
    "people unable to escape",
  ];

  const highKeywords = [
    "water entering homes",
    "water entering house",
    "house flooded",
    "evacuation",
    "rescue",
    "injured",
    "medical emergency",
    "severe flooding",
    "submerged road",
    "electric shock",
    "power line",
    "medical",
    "ambulance",
    "elderly",
    "baby",
    "child",
  ];

  const mediumKeywords = [
    "waterlogging",
    "tree fallen",
    "blocked road",
    "road blocked",
    "rising water",
    "flood warning",
    "traffic blocked",
    "water level rising",
    "fallen tree",
    "damaged bridge",
  ];

  if (criticalKeywords.some((word) => text.includes(word))) {
    return "Critical";
  }

  if (highKeywords.some((word) => text.includes(word))) {
    return "High";
  }

  if (mediumKeywords.some((word) => text.includes(word))) {
    return "Medium";
  }

  return "Low";
}

function getWeatherDescription(code) {
  const descriptions = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Depositing rime fog",
    51: "Light drizzle",
    53: "Moderate drizzle",
    55: "Dense drizzle",
    61: "Light rain",
    63: "Moderate rain",
    65: "Heavy rain",
    66: "Freezing rain",
    67: "Heavy freezing rain",
    71: "Light snowfall",
    73: "Moderate snowfall",
    75: "Heavy snowfall",
    77: "Snow grains",
    80: "Light rain showers",
    81: "Moderate rain showers",
    82: "Heavy rain showers",
    85: "Snow showers",
    86: "Heavy snow showers",
    95: "Thunderstorm",
    96: "Thunderstorm with hail",
    99: "Heavy thunderstorm with hail",
  };

  return descriptions[code] || "Weather unavailable";
}

function getWeatherIcon(code) {
  if (code === 0) return "☀️";
  if ([1, 2].includes(code)) return "🌤️";
  if ([3, 45, 48].includes(code)) return "☁️";
  if ([51, 53, 55, 61, 63, 65, 66, 67, 80, 81, 82].includes(code))
    return "🌧️";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "❄️";
  if ([95, 96, 99].includes(code)) return "⛈️";
  return "🌦️";
}

function getStatusColor(status) {
  if (status === "Pending") return "status-pending";
  if (status === "In Progress") return "status-progress";
  if (status === "Dispatched") return "status-dispatched";
  if (status === "Resolved") return "status-resolved";
  return "status-monitoring";
}

function getPriorityColor(priority) {
  if (priority === "Critical") return "priority-critical";
  if (priority === "High") return "priority-high";
  if (priority === "Medium") return "priority-medium";
  return "priority-low";
}

function formatTime(dateString) {
  if (!dateString) return "Recently";

  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) return "Recently";

  return date.toLocaleString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "short",
  });
}

function normalizeText(text) {
  return (text || "")
    .toLowerCase()
    .replace(/[^\w\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

// ---------------- INTERACTIVE INCIDENT MAP ----------------

// Approximate coordinates for the prototype's sample Mysuru-area incidents.
const knownIncidentCoordinates = {
  "hebbal main road": [12.3375, 76.6395],
  "vijayanagar 2nd stage": [12.3155, 76.6215],
  "hunsur road": [12.3045, 76.6175],
  "krs road junction": [12.3305, 76.6415],
  "nanjangud road": [12.2745, 76.6595],
  "chamundi hill base": [12.2725, 76.6705],
  "srirangapatna": [12.4225, 76.6845],
};

const incidentMarkerIcon = (priority) => {
  const color =
    priority === "Critical" ? "#dc2626" :
    priority === "High" ? "#f97316" :
    priority === "Medium" ? "#eab308" : "#16a34a";

  return L.divIcon({
    className: "floodlens-marker-wrapper",
    html: `<div style="width:24px;height:24px;border-radius:50%;background:${color};border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,.35);"></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
};

function IncidentMap({ incidents }) {
  const [mapFilter, setMapFilter] = useState("All");
  const [coordinatesByLocation, setCoordinatesByLocation] = useState({});

  useEffect(() => {
    let cancelled = false;

    const findMissingCoordinates = async () => {
      const locations = [...new Set(
        incidents.map((incident) => (incident.location || "").trim()).filter(Boolean)
      )].filter((location) => {
        const key = location.toLowerCase();
        return !knownIncidentCoordinates[key] && !coordinatesByLocation[key];
      });

      const results = await Promise.all(
        locations.map(async (location) => {
          const key = location.toLowerCase();
          try {
            const query = encodeURIComponent(`${location}, Mysuru, Karnataka, India`);
            const response = await fetch(
              `https://geocoding-api.open-meteo.com/v1/search?name=${query}&count=1&language=en&format=json`
            );
            if (!response.ok) return null;
            const data = await response.json();
            const result = data.results?.[0];
            return result ? [key, [result.latitude, result.longitude]] : null;
          } catch {
            // If geocoding fails, the location will remain listed as unplaced.
            return null;
          }
        })
      );

      if (!cancelled) {
        const found = Object.fromEntries(results.filter(Boolean));
        if (Object.keys(found).length) {
          setCoordinatesByLocation((previous) => ({ ...previous, ...found }));
        }
      }
    };

    findMissingCoordinates();
    return () => {
      cancelled = true;
    };
  }, [incidents, coordinatesByLocation]);

  const visibleIncidents = incidents.filter(
    (incident) => mapFilter === "All" || incident.priority === mapFilter
  );

  const locatedIncidents = visibleIncidents
    .map((incident) => {
      const key = (incident.location || "").trim().toLowerCase();
      const coords = knownIncidentCoordinates[key] || coordinatesByLocation[key];
      return coords ? { ...incident, mapCoordinates: coords } : null;
    })
    .filter(Boolean);

  const unlocatedCount = visibleIncidents.length - locatedIncidents.length;

  return (
    <div className="floodlens-map-section">
      <div className="floodlens-map-toolbar" style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "12px", marginBottom: "14px" }}>
        <div className="floodlens-map-filters" style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
          {["All", "Critical", "High", "Medium", "Low"].map((priority) => (
            <button
              key={priority}
              type="button"
              className="floodlens-map-filter"
              onClick={() => setMapFilter(priority)}
              style={{
                border: "1px solid #cbd5e1",
                borderRadius: "999px",
                padding: "7px 13px",
                background: mapFilter === priority ? "#2563eb" : "#ffffff",
                color: mapFilter === priority ? "#ffffff" : "#334155",
                fontWeight: mapFilter === priority ? 600 : 500,
                cursor: "pointer",
              }}
            >
              {priority}
            </button>
          ))}
        </div>
        <div className="floodlens-map-count" style={{ color: "#64748b", fontSize: "13px" }}>
          Showing {locatedIncidents.length} of {visibleIncidents.length} incidents
        </div>
      </div>

      <div style={{ height: "520px", width: "100%", borderRadius: "14px", overflow: "hidden", border: "1px solid #dbe3ee" }}>
        <MapContainer
          center={[12.2958, 76.6394]}
          zoom={12}
          scrollWheelZoom={true}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {locatedIncidents.map((incident) => (
            <Marker
              key={incident.id}
              position={incident.mapCoordinates}
              icon={incidentMarkerIcon(incident.priority)}
            >
              <Popup>
                <div style={{ minWidth: "190px" }}>
                  <strong>{incident.title}</strong>
                  <p style={{ margin: "6px 0" }}>📍 {incident.location}</p>
                  <p style={{ margin: "4px 0" }}>
                    <strong>Priority:</strong> {incident.priority}
                  </p>
                  <p style={{ margin: "4px 0" }}>
                    <strong>Status:</strong> {incident.status}
                  </p>
                  <p style={{ margin: "4px 0" }}>
                    {incident.description || "No description provided."}
                  </p>
                  {incident.peopleAffected ? (
                    <p style={{ margin: "4px 0" }}>
                      <strong>People affected:</strong> {incident.peopleAffected}
                    </p>
                  ) : null}
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      <div className="floodlens-map-legend" style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "14px" }}>
        {[
          ["Critical", "#dc2626"],
          ["High", "#f97316"],
          ["Medium", "#eab308"],
          ["Low", "#16a34a"],
        ].map(([priority, color]) => (
          <span key={priority} className="floodlens-map-legend-item" style={{ display: "inline-flex", alignItems: "center", gap: "7px", marginRight: "16px" }}>
            <span className="floodlens-map-legend-dot" style={{ width: "10px", height: "10px", borderRadius: "50%", background: color, display: "inline-block" }} />
            {priority}
          </span>
        ))}
      </div>

      {unlocatedCount > 0 && (
        <p className="floodlens-map-note">
          {unlocatedCount} incident location(s) could not be placed yet. Try using a more specific location name.
        </p>
      )}
      <p className="floodlens-map-note" style={{ color: "#64748b", fontSize: "13px", marginTop: "8px" }}>
        Sample incident markers use approximate coordinates. Other locations are looked up using Open-Meteo geocoding.
      </p>
    </div>
  );
}

function App() {
  const [incidents, setIncidents] = useState(initialIncidents);
  const [responseTeams, setResponseTeams] = useState(teamsData);
  const [assignments, setAssignments] = useState({});
  const [activePage, setActivePage] = useState("Overview");
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("All");

  const [showReportForm, setShowReportForm] = useState(false);

  const [form, setForm] = useState({
    title: "",
    location: "",
    type: "Flooding",
    description: "",
    peopleAffected: "",
    trapped: "",
    medical: "",
    contact: "",
    priority: "Auto Detect",
  });

  const [suggestedPriority, setSuggestedPriority] = useState("Low");

  const [modal, setModal] = useState(null);
  const [pendingIncident, setPendingIncident] = useState(null);
  const [missingInformation, setMissingInformation] = useState([]);

  const [weather, setWeather] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [weatherError, setWeatherError] = useState("");
  const [weatherLocation, setWeatherLocation] = useState("");
  const [coordinates, setCoordinates] = useState(null);

  const [notification, setNotification] = useState("");

  // ---------------- WEATHER ----------------

  const loadWeather = () => {
    setWeatherLoading(true);
    setWeatherError("");

    if (!navigator.geolocation) {
      setWeatherError("Your browser does not support GPS location.");
      setWeatherLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;

        setCoordinates({ latitude, longitude });

        try {
          const url =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}` +
            `&longitude=${longitude}` +
            `&current=temperature_2m,relative_humidity_2m,precipitation,rain,showers,weather_code,wind_speed_10m` +
            `&timezone=auto`;

          const response = await fetch(url);

          if (!response.ok) {
            throw new Error("Weather service unavailable");
          }

          const data = await response.json();

          setWeather(data.current);
          setWeatherLocation(
            `${latitude.toFixed(3)}, ${longitude.toFixed(3)}`
          );
          setWeatherLoading(false);
        } catch (error) {
          setWeatherError("Unable to load live weather. Please retry.");
          setWeatherLoading(false);
        }
      },
      (error) => {
        if (error.code === 1) {
          setWeatherError(
            "Location permission denied. Allow location in your browser."
          );
        } else if (error.code === 2) {
          setWeatherError("Your location could not be detected.");
        } else {
          setWeatherError("Location request timed out.");
        }

        setWeatherLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 60000,
      }
    );
  };

  useEffect(() => {
    loadWeather();
  }, []);

  // ---------------- NOTIFICATIONS ----------------

  useEffect(() => {
    if (!notification) return;

    const timer = setTimeout(() => {
      setNotification("");
    }, 3500);

    return () => clearTimeout(timer);
  }, [notification]);

  // ---------------- STATISTICS ----------------

  const totalIncidents = incidents.length;

  const criticalCount = incidents.filter(
    (incident) => incident.priority === "Critical"
  ).length;

  const pendingCount = incidents.filter(
    (incident) => incident.status === "Pending"
  ).length;

  const activeCount = incidents.filter(
    (incident) =>
      incident.status === "In Progress" ||
      incident.status === "Dispatched"
  ).length;

  const resolvedCount = incidents.filter(
    (incident) => incident.status === "Resolved"
  ).length;

  const priorityCounts = {
    Critical: incidents.filter((i) => i.priority === "Critical").length,
    High: incidents.filter((i) => i.priority === "High").length,
    Medium: incidents.filter((i) => i.priority === "Medium").length,
    Low: incidents.filter((i) => i.priority === "Low").length,
  };

  // ---------------- FILTERING ----------------

  const filteredIncidents = useMemo(() => {
    return incidents.filter((incident) => {
      const searchText = normalizeText(
        `${incident.id} ${incident.title} ${incident.location} ${incident.type} ${incident.description}`
      );

      const matchesSearch = searchText.includes(normalizeText(search));

      const matchesPriority =
        priorityFilter === "All" ||
        incident.priority === priorityFilter;

      return matchesSearch && matchesPriority;
    });
  }, [incidents, search, priorityFilter]);

  // ---------------- FORM HANDLING ----------------

  const updateForm = (field, value) => {
    const updatedForm = {
      ...form,
      [field]: value,
    };

    setForm(updatedForm);

    const detected = getPriority(
      updatedForm.title,
      updatedForm.description,
      updatedForm.type
    );

    setSuggestedPriority(detected);
  };

  const clearForm = () => {
    setForm({
      title: "",
      location: "",
      type: "Flooding",
      description: "",
      peopleAffected: "",
      trapped: "",
      medical: "",
      contact: "",
      priority: "Auto Detect",
    });

    setSuggestedPriority("Low");
  };

  // ---------------- MISSING INFORMATION ----------------

  const checkMissingInformation = (incident) => {
    const missing = [];

    if (!incident.location.trim()) {
      missing.push("Exact location");
    }

    if (
      incident.peopleAffected === "" ||
      incident.peopleAffected === null ||
      incident.peopleAffected === undefined
    ) {
      missing.push("Number of people affected");
    }

    if (
      !incident.trapped ||
      incident.trapped === "Unknown"
    ) {
      missing.push("Whether people are trapped");
    }

    if (
      !incident.medical ||
      incident.medical === "Unknown"
    ) {
      missing.push("Medical assistance requirement");
    }

    if (!incident.contact.trim()) {
      missing.push("Reporter contact number (optional)");
    }

    return missing;
  };

  // ---------------- DUPLICATE DETECTION ----------------

  const checkDuplicate = (newIncident) => {
    const newTitle = normalizeText(newIncident.title);
    const newLocation = normalizeText(newIncident.location);

    return incidents.find((existing) => {
      const oldTitle = normalizeText(existing.title);
      const oldLocation = normalizeText(existing.location);

      const sameLocation = oldLocation === newLocation;

      const sameTitle =
        oldTitle === newTitle ||
        oldTitle.includes(newTitle) ||
        newTitle.includes(oldTitle);

      return sameLocation && sameTitle;
    });
  };

  // ---------------- SUBMIT REPORT ----------------

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!form.title.trim() || !form.location.trim()) {
      setNotification("Please enter an incident title and location.");
      return;
    }

    const detectedPriority = getPriority(
      form.title,
      form.description,
      form.type
    );

    const finalPriority =
      form.priority === "Auto Detect"
        ? detectedPriority
        : form.priority;

    const newIncident = {
      id: `FL-${Date.now().toString().slice(-5)}`,
      title: form.title.trim(),
      location: form.location.trim(),
      type: form.type,
      priority: finalPriority,
      status: "Pending",
      description: form.description.trim(),
      peopleAffected: form.peopleAffected,
      trapped: form.trapped || "Unknown",
      medical: form.medical || "Unknown",
      contact: form.contact.trim(),
      time: new Date().toISOString(),
    };

    const duplicate = checkDuplicate(newIncident);

    if (duplicate) {
      setPendingIncident(newIncident);
      setModal({
        type: "duplicate",
        existing: duplicate,
      });
      return;
    }

    proceedWithIncident(newIncident);
  };

  const proceedWithIncident = (incident) => {
    const missing = checkMissingInformation(incident);

    if (missing.length > 0) {
      setPendingIncident(incident);
      setMissingInformation(missing);

      setModal({
        type: "missing",
        missing,
      });

      return;
    }

    addIncident(incident);
  };

  const addIncident = (incident) => {
    setIncidents((previous) => [incident, ...previous]);

    setShowReportForm(false);
    setModal(null);
    setPendingIncident(null);
    setMissingInformation([]);

    clearForm();

    setNotification("Incident successfully added to FloodLens.");
  };

  const submitIncompleteReport = () => {
    if (!pendingIncident) return;

    addIncident(pendingIncident);
  };

  const goBackToForm = () => {
    setModal(null);
    setShowReportForm(true);
  };

  // ---------------- SMART TEAM ASSIGNMENT ----------------

  const handleAssignTeam = (incidentId, team) => {
    if (!incidentId || !team) {
      setNotification("No suitable available team was found.");
      return;
    }

    setAssignments((previous) => ({
      ...previous,
      [incidentId]: team.id,
    }));

    setResponseTeams((previous) =>
      previous.map((item) =>
        item.id === team.id ? { ...item, status: "Busy" } : item
      )
    );

    setIncidents((previous) =>
      previous.map((incident) =>
        incident.id === incidentId
          ? { ...incident, status: "In Progress" }
          : incident
      )
    );

    setNotification(`${team.name} assigned successfully.`);
  };

  // ---------------- STATUS UPDATES ----------------

  const updateStatus = (incidentId) => {
    setIncidents((previous) =>
      previous.map((incident) => {
        if (incident.id !== incidentId) return incident;

        const statusSequence = [
          "Pending",
          "In Progress",
          "Dispatched",
          "Resolved",
        ];

        const currentIndex = statusSequence.indexOf(incident.status);

        const nextStatus =
          currentIndex === -1
            ? "In Progress"
            : statusSequence[
                Math.min(currentIndex + 1, statusSequence.length - 1)
              ];

        return {
          ...incident,
          status: nextStatus,
        };
      })
    );

    setNotification("Incident status updated.");
  };

  // ---------------- SAMPLE REPORT ----------------

  const addSampleReport = () => {
    const sample = {
      id: `FL-${Date.now().toString().slice(-5)}`,
      title: "People trapped due to rising flood water",
      location: "Srirangapatna",
      type: "Rescue Request",
      priority: "Critical",
      status: "Pending",
      description: "Residents are trapped inside their house.",
      peopleAffected: "4",
      trapped: "Yes",
      medical: "Unknown",
      contact: "",
      time: new Date().toISOString(),
    };

    setIncidents((previous) => [sample, ...previous]);
    setNotification("Sample emergency report added.");
  };

  // ---------------- PAGE TITLE ----------------

  const pageDescription = {
    Overview: "Real-time disaster response monitoring dashboard",
    Incidents: "Monitor, search and manage incoming reports",
    "Response Teams": "Automatically match incidents with available response teams",
    Reports: "Incident summary and response statistics",
    "Map View": "Location-based incident monitoring",
    Settings: "FloodLens prototype settings",
  };

  // ---------------- COMPONENTS ----------------

  const StatCard = ({ title, value, subtitle, icon, color }) => (
    <div className="stat-card">
      <div className="stat-card-top">
        <div>
          <div className="stat-label">{title}</div>
          <div className="stat-value">{value}</div>
          <div className="stat-subtitle">{subtitle}</div>
        </div>

        <div className={`stat-icon ${color}`}>{icon}</div>
      </div>
    </div>
  );

  const IncidentTable = ({ items }) => (
    <div className="table-wrapper">
      <table className="incident-table">
        <thead>
          <tr>
            <th>Incident</th>
            <th>Location</th>
            <th>Priority</th>
            <th>Status</th>
            <th>Time</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {items.length === 0 ? (
            <tr>
              <td colSpan="6" className="empty-table">
                No incidents found.
              </td>
            </tr>
          ) : (
            items.map((incident) => (
              <tr key={incident.id}>
                <td>
                  <div className="incident-name">
                    {incident.title}
                  </div>

                  <div className="incident-id">
                    {incident.id} · {incident.type}
                  </div>
                </td>

                <td>{incident.location}</td>

                <td>
                  <span
                    className={`badge ${getPriorityColor(
                      incident.priority
                    )}`}
                  >
                    {incident.priority}
                  </span>
                </td>

                <td>
                  <span
                    className={`badge ${getStatusColor(
                      incident.status
                    )}`}
                  >
                    {incident.status}
                  </span>
                </td>

                <td>{formatTime(incident.time)}</td>

                <td>
                  {incident.status !== "Resolved" ? (
                    <button
                      className="small-button"
                      onClick={() => updateStatus(incident.id)}
                    >
                      Update
                    </button>
                  ) : (
                    <span className="resolved-text">Completed</span>
                  )}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );

  // ---------------- MAIN UI ----------------

  return (
    <div className="app-shell">
      {/* SIDEBAR */}

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">🌊</div>

          <div>
            <h2>FloodLens</h2>
            <span>DISASTER INTELLIGENCE</span>
          </div>
        </div>

        <div className="sidebar-section-label">WORKSPACE</div>

        {[
          ["Overview", "◫"],
          ["Incidents", "⚠"],
          ["Response Teams", "♧"],
          ["Reports", "▤"],
          ["Map View", "⌖"],
        ].map(([page, icon]) => (
          <button
            key={page}
            className={`nav-item ${
              activePage === page ? "active" : ""
            }`}
            onClick={() => {
              setActivePage(page);
              setShowReportForm(false);
            }}
          >
            <span className="nav-icon">{icon}</span>
            {page}
          </button>
        ))}

        <div className="sidebar-section-label">SYSTEM</div>

        <button
          className={`nav-item ${
            activePage === "Settings" ? "active" : ""
          }`}
          onClick={() => setActivePage("Settings")}
        >
          <span className="nav-icon">⚙</span>
          Settings
        </button>

        <div className="sidebar-bottom">
          <div className="system-status">
            <span className="green-dot"></span>
            System Operational
          </div>

          <div className="prototype-label">
            FLOOD RESPONSE PROTOTYPE
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}

      <main className="main-content">
        <header className="topbar">
          <div>
            <div className="breadcrumb">
              FLOOD RESPONSE / {activePage.toUpperCase()}
            </div>

            <h1>{activePage}</h1>

            <p className="page-description">
              {pageDescription[activePage]}
            </p>
          </div>

          <div className="topbar-actions">
            <div className="live-indicator">
              <span className="green-dot"></span>
              LIVE MONITORING
            </div>

            <button
              className="primary-button"
              onClick={() => {
                setActivePage("Incidents");
                setShowReportForm(true);
              }}
            >
              + Report Incident
            </button>
          </div>
        </header>

        {/* OVERVIEW */}

        {activePage === "Overview" && (
          <>
            <section className="stats-grid">
              <StatCard
                title="Total Incidents"
                value={totalIncidents}
                subtitle="All reported incidents"
                icon="📋"
                color="blue"
              />

              <StatCard
                title="Critical Alerts"
                value={criticalCount}
                subtitle="Requires urgent attention"
                icon="🚨"
                color="red"
              />

              <StatCard
                title="Pending Reports"
                value={pendingCount}
                subtitle="Awaiting response"
                icon="⏳"
                color="orange"
              />

              <StatCard
                title="Active Responses"
                value={activeCount}
                subtitle="Teams responding"
                icon="🚑"
                color="green"
              />
            </section>

            <section className="overview-grid">
              {/* WEATHER */}

              <div className="panel weather-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Live Weather Conditions</h3>
                    <p>GPS-based current weather</p>
                  </div>

                  <button
                    className="icon-button"
                    onClick={loadWeather}
                    title="Refresh weather"
                  >
                    ↻
                  </button>
                </div>

                {weatherLoading ? (
                  <div className="weather-loading">
                    <div className="loading-spinner"></div>
                    Getting your live location and weather...
                  </div>
                ) : weatherError ? (
                  <div className="weather-error">
                    <div className="weather-error-icon">📍</div>

                    <p>{weatherError}</p>

                    <button
                      className="small-button"
                      onClick={loadWeather}
                    >
                      Retry
                    </button>
                  </div>
                ) : weather ? (
                  <>
                    <div className="weather-main">
                      <div className="weather-icon">
                        {getWeatherIcon(weather.weather_code)}
                      </div>

                      <div>
                        <div className="weather-temperature">
                          {weather.temperature_2m}°
                        </div>

                        <div className="weather-description">
                          {getWeatherDescription(
                            weather.weather_code
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="weather-location">
                      📍 GPS: {weatherLocation}
                    </div>

                    <div className="weather-details">
                      <div className="weather-detail">
                        <span>💧 Humidity</span>
                        <strong>
                          {weather.relative_humidity_2m}%
                        </strong>
                      </div>

                      <div className="weather-detail">
                        <span>🌧 Rain</span>
                        <strong>{weather.rain} mm</strong>
                      </div>

                      <div className="weather-detail">
                        <span>🌂 Precipitation</span>
                        <strong>{weather.precipitation} mm</strong>
                      </div>

                      <div className="weather-detail">
                        <span>💨 Wind</span>
                        <strong>{weather.wind_speed_10m} km/h</strong>
                      </div>
                    </div>

                    <div className="weather-note">
                      Weather data is based on your current GPS
                      coordinates and Open-Meteo.
                    </div>
                  </>
                ) : (
                  <div className="weather-error">
                    Weather data unavailable.
                  </div>
                )}
              </div>

              {/* PRIORITY CHART */}

              <div className="panel">
                <div className="panel-heading">
                  <div>
                    <h3>Incident Priority</h3>
                    <p>Distribution of reported incidents</p>
                  </div>
                </div>

                <div className="priority-chart">
                  {Object.entries(priorityCounts).map(
                    ([priority, count]) => {
                      const percentage =
                        totalIncidents > 0
                          ? (count / totalIncidents) * 100
                          : 0;

                      return (
                        <div
                          className="priority-row"
                          key={priority}
                        >
                          <div className="priority-row-top">
                            <span>{priority}</span>
                            <strong>{count}</strong>
                          </div>

                          <div className="progress-track">
                            <div
                              className={`progress-fill ${getPriorityColor(
                                priority
                              )}`}
                              style={{
                                width: `${percentage}%`,
                              }}
                            ></div>
                          </div>
                        </div>
                      );
                    }
                  )}
                </div>

                <div className="chart-footer">
                  Based on all active and reported incidents
                </div>
              </div>
            </section>

            {/* INCIDENTS */}

            <section className="panel incident-panel">
              <div className="panel-heading incident-heading">
                <div>
                  <h3>Recent Incidents</h3>
                  <p>Latest reports from the field</p>
                </div>

                <button
                  className="secondary-button"
                  onClick={() => setActivePage("Incidents")}
                >
                  View All →
                </button>
              </div>

              <IncidentTable
                items={filteredIncidents.slice(0, 5)}
              />
            </section>

            {/* RESPONSE TEAMS */}

            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h3>Response Teams</h3>
                  <p>Current team availability</p>
                </div>

                <button
                  className="secondary-button"
                  onClick={() => setActivePage("Response Teams")}
                >
                  View Teams →
                </button>
              </div>

              <div className="teams-grid">
                {teams.map((team) => (
                  <div className="team-card" key={team.name}>
                    <div className="team-icon">{team.icon}</div>

                    <div className="team-info">
                      <strong>{team.name}</strong>
                      <span>{team.type}</span>
                    </div>

                    <span
                      className={`team-status ${
                        team.status === "Available"
                          ? "team-available"
                          : "team-busy"
                      }`}
                    >
                      {team.status}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {/* INCIDENTS PAGE */}

        {activePage === "Incidents" && (
          <section className="panel incident-panel">
            {showReportForm ? (
              <div className="report-form-container">
                <div className="panel-heading">
                  <div>
                    <h3>Report New Incident</h3>
                    <p>
                      Enter incident information. Missing details
                      will be detected automatically.
                    </p>
                  </div>

                  <button
                    className="secondary-button"
                    onClick={() => {
                      setShowReportForm(false);
                      clearForm();
                    }}
                  >
                    Cancel
                  </button>
                </div>

                <form
                  className="report-form"
                  onSubmit={handleSubmit}
                >
                  <div className="form-grid">
                    <div className="form-field">
                      <label>Incident Title *</label>

                      <input
                        value={form.title}
                        onChange={(e) =>
                          updateForm("title", e.target.value)
                        }
                        placeholder="Example: Water entering house"
                        required
                      />
                    </div>

                    <div className="form-field">
                      <label>Location *</label>

                      <input
                        value={form.location}
                        onChange={(e) =>
                          updateForm("location", e.target.value)
                        }
                        placeholder="Street, area, landmark"
                        required
                      />
                    </div>

                    <div className="form-field">
                      <label>Incident Type</label>

                      <select
                        value={form.type}
                        onChange={(e) =>
                          updateForm("type", e.target.value)
                        }
                      >
                        <option>Flooding</option>
                        <option>Rescue Request</option>
                        <option>Road Block</option>
                        <option>Medical</option>
                        <option>Infrastructure</option>
                        <option>Flood Warning</option>
                        <option>Evacuation</option>
                        <option>Other</option>
                      </select>
                    </div>

                    <div className="form-field">
                      <label>Priority</label>

                      <select
                        value={form.priority}
                        onChange={(e) =>
                          updateForm("priority", e.target.value)
                        }
                      >
                        <option>Auto Detect</option>
                        <option>Critical</option>
                        <option>High</option>
                        <option>Medium</option>
                        <option>Low</option>
                      </select>

                      <div className="priority-suggestion">
                        🤖 Suggested priority:{" "}
                        <strong>{suggestedPriority}</strong>
                      </div>
                    </div>

                    <div className="form-field">
                      <label>Number of People Affected</label>

                      <input
                        type="number"
                        min="0"
                        value={form.peopleAffected}
                        onChange={(e) =>
                          updateForm(
                            "peopleAffected",
                            e.target.value
                          )
                        }
                        placeholder="Enter number"
                      />
                    </div>

                    <div className="form-field">
                      <label>Are People Trapped?</label>

                      <select
                        value={form.trapped}
                        onChange={(e) =>
                          updateForm("trapped", e.target.value)
                        }
                      >
                        <option value="">Select answer</option>
                        <option value="Yes">Yes</option>
                        <option value="No">No</option>
                        <option value="Unknown">Unknown</option>
                      </select>
                    </div>

                    <div className="form-field">
                      <label>Medical Assistance Required?</label>

                      <select
                        value={form.medical}
                        onChange={(e) =>
                          updateForm("medical", e.target.value)
                        }
                      >
                        <option value="">Select answer</option>
                        <option value="Yes">Yes</option>
                        <option value="No">No</option>
                        <option value="Unknown">Unknown</option>
                      </select>
                    </div>

                    <div className="form-field">
                      <label>Reporter Contact (Optional)</label>

                      <input
                        value={form.contact}
                        onChange={(e) =>
                          updateForm("contact", e.target.value)
                        }
                        placeholder="Phone number"
                        type="tel"
                      />
                    </div>

                    <div className="form-field full-width">
                      <label>Description</label>

                      <textarea
                        value={form.description}
                        onChange={(e) =>
                          updateForm("description", e.target.value)
                        }
                        placeholder="Describe the situation, damage, water level, or assistance needed..."
                        rows="4"
                      />
                    </div>
                  </div>

                  <div className="form-info-box">
                    <span>ℹ️</span>

                    <div>
                      <strong>Smart Report Validation</strong>

                      <p>
                        FloodLens checks for missing information
                        before accepting your report. You can still
                        submit emergency reports when details are
                        unavailable.
                      </p>
                    </div>
                  </div>

                  <div className="form-actions">
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={clearForm}
                    >
                      Clear Form
                    </button>

                    <button
                      type="submit"
                      className="primary-button"
                    >
                      Check & Submit Report
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <>
                <div className="panel-heading incident-heading">
                  <div>
                    <h3>Incident Management</h3>
                    <p>
                      {incidents.length} reports recorded
                    </p>
                  </div>

                  <button
                    className="primary-button"
                    onClick={() => setShowReportForm(true)}
                  >
                    + New Incident
                  </button>
                </div>

                <div className="filter-bar">
                  <input
                    className="search-input"
                    placeholder="Search incidents, location or ID..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />

                  <select
                    className="filter-select"
                    value={priorityFilter}
                    onChange={(e) =>
                      setPriorityFilter(e.target.value)
                    }
                  >
                    <option>All</option>
                    <option>Critical</option>
                    <option>High</option>
                    <option>Medium</option>
                    <option>Low</option>
                  </select>

                  <button
                    className="secondary-button"
                    onClick={addSampleReport}
                  >
                    + Demo Emergency
                  </button>
                </div>

                <IncidentTable items={filteredIncidents} />
              </>
            )}
          </section>
        )}

        {/* RESPONSE TEAMS PAGE */}

        {activePage === "Response Teams" && (
          <TeamAssignment
            incidents={incidents}
            teams={responseTeams}
            assignments={assignments}
            onAssign={handleAssignTeam}
          />
        )}

        {/* REPORTS PAGE */}

        {activePage === "Reports" && (
          <>
            <section className="stats-grid">
              <StatCard
                title="Total Reports"
                value={totalIncidents}
                subtitle="All recorded reports"
                icon="📋"
                color="blue"
              />

              <StatCard
                title="Resolved"
                value={resolvedCount}
                subtitle="Successfully completed"
                icon="✅"
                color="green"
              />

              <StatCard
                title="Critical"
                value={criticalCount}
                subtitle="Highest priority"
                icon="🚨"
                color="red"
              />

              <StatCard
                title="Pending"
                value={pendingCount}
                subtitle="Awaiting action"
                icon="⏳"
                color="orange"
              />
              {/* REPORTS PAGE */}

{activePage === "Reports" && (
  <section className="panel">
    <Analytics incidents={incidents} />
  </section>
)}
            </section>

            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h3>Incident Summary</h3>
                  <p>Current distribution of incidents</p>
                </div>
              </div>

              <div className="report-summary">
                {Object.entries(priorityCounts).map(
                  ([priority, count]) => (
                    <div className="report-summary-item" key={priority}>
                      <span
                        className={`badge ${getPriorityColor(priority)}`}
                      >
                        {priority}
                      </span>

                      <strong>{count} incidents</strong>
                    </div>
                  )
                )}
              </div>
            </section>
          </>
        )}

        {/* MAP VIEW */}

        {activePage === "Map View" && (
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h3>Interactive Flood Incident Map</h3>
                <p>View incident locations, priorities, and response status</p>
              </div>
            </div>

            <IncidentMap incidents={incidents} />
          </section>
        )}

        {/* SETTINGS */}

        {activePage === "Settings" && (
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h3>FloodLens Settings</h3>
                <p>Prototype system information</p>
              </div>
            </div>

            <div className="settings-list">
              <div className="settings-item">
                <span>Application</span>
                <strong>FloodLens</strong>
              </div>

              <div className="settings-item">
                <span>Prototype version</span>
                <strong>1.0</strong>
              </div>

              <div className="settings-item">
                <span>Weather provider</span>
                <strong>Open-Meteo</strong>
              </div>

              <div className="settings-item">
                <span>Location service</span>
                <strong>Browser GPS</strong>
              </div>

              <div className="settings-item">
                <span>Incident storage</span>
                <strong>Temporary browser session</strong>
              </div>

              <div className="settings-item">
                <span>System status</span>
                <strong className="green-text">Operational</strong>
              </div>
            </div>
          </section>
        )}

        <footer className="footer">
          <span>FloodLens Disaster Intelligence Platform</span>
          <span>Prototype · Built for disaster response</span>
        </footer>
      </main>

      {/* NOTIFICATION */}

      {notification && (
        <div className="toast">
          <span>✓</span>
          {notification}
        </div>
      )}

      {/* MODALS */}

      {modal && (
        <div className="modal-overlay">
          <div className="modal">
            {modal.type === "duplicate" && (
              <>
                <div className="modal-icon warning-icon">⚠️</div>

                <h2>Possible Duplicate Report</h2>

                <p className="modal-description">
                  A similar incident has already been reported at
                  this location. Check whether this is the same
                  incident before creating another report.
                </p>

                <div className="duplicate-box">
                  <div className="duplicate-label">
                    EXISTING REPORT
                  </div>

                  <strong>{modal.existing.title}</strong>

                  <p>{modal.existing.location}</p>

                  <span
                    className={`badge ${getPriorityColor(
                      modal.existing.priority
                    )}`}
                  >
                    {modal.existing.priority}
                  </span>

                  <span
                    className={`badge ${getStatusColor(
                      modal.existing.status
                    )}`}
                  >
                    {modal.existing.status}
                  </span>
                </div>

                <div className="duplicate-box new-report-box">
                  <div className="duplicate-label">
                    NEW REPORT
                  </div>

                  <strong>{pendingIncident?.title}</strong>

                  <p>{pendingIncident?.location}</p>
                </div>

                <div className="modal-actions">
                  <button
                    className="secondary-button"
                    onClick={() => setModal(null)}
                  >
                    Cancel
                  </button>

                  <button
                    className="primary-button"
                    onClick={() => {
                      const incident = pendingIncident;
                      setModal(null);

                      if (incident) {
                        proceedWithIncident(incident);
                      }
                    }}
                  >
                    Add Anyway
                  </button>
                </div>
              </>
            )}

            {modal.type === "missing" && (
              <>
                <div className="modal-icon warning-icon">⚠️</div>

                <h2>Missing Information Detected</h2>

                <p className="modal-description">
                  This incident report is incomplete. Additional
                  information can help emergency teams respond
                  faster and more accurately.
                </p>

                <div className="missing-list">
                  {missingInformation.map((item, index) => (
                    <div className="missing-item" key={index}>
                      <span className="missing-icon">!</span>

                      <span>{item}</span>

                      {item.includes("optional") && (
                        <span className="optional-label">
                          OPTIONAL
                        </span>
                      )}
                    </div>
                  ))}
                </div>

                <div className="emergency-note">
                  🚨 If this is an emergency, do not delay
                  reporting just because information is missing.
                </div>

                <div className="modal-actions">
                  <button
                    className="secondary-button"
                    onClick={goBackToForm}
                  >
                    Complete Details
                  </button>

                  <button
                    className="primary-button"
                    onClick={submitIncompleteReport}
                  >
                    Submit Anyway
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;