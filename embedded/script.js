const demoProfile = {
  driverName: "Arjun Rao",
  vehicleId: "KA-05-MH-2217",
  driverPhone: "+91 98765 43210",
  emergencyContact: "+91 90000 11223",
};

const state = {
  connectionType: "simulation",
  endpoint: "",
  pollTimer: null,
  socket: null,
  hospitalMarker: null,
  riderMarker: null,
  map: null,
  routeTrail: [],
  routeLine: null,
  lastHospitalFetchCoords: null,
  lastPayload: {
    helmet: true,
    alcohol: false,
    crash: false,
    latitude: 12.9716,
    longitude: 77.5946,
  },
};

const routeSamples = [
  { latitude: 12.9716, longitude: 77.5946 },
  { latitude: 12.9724, longitude: 77.5962 },
  { latitude: 12.9735, longitude: 77.5981 },
  { latitude: 12.9748, longitude: 77.6008 },
  { latitude: 12.9762, longitude: 77.6039 },
  { latitude: 12.9773, longitude: 77.6071 },
  { latitude: 12.9791, longitude: 77.6095 },
];

let simulatorIndex = 0;
let simulatorWarning = false;

const elements = {
  driverName: document.getElementById("driverName"),
  vehicleId: document.getElementById("vehicleId"),
  systemSummary: document.getElementById("systemSummary"),
  helmetStatus: document.getElementById("helmetStatus"),
  alcoholStatus: document.getElementById("alcoholStatus"),
  rideStatus: document.getElementById("rideStatus"),
  helmetTile: document.getElementById("helmetTile"),
  alcoholTile: document.getElementById("alcoholTile"),
  rideTile: document.getElementById("rideTile"),
  latitudeValue: document.getElementById("latitudeValue"),
  longitudeValue: document.getElementById("longitudeValue"),
  lastUpdated: document.getElementById("lastUpdated"),
  hospitalHighlight: document.getElementById("hospitalHighlight"),
  hospitalList: document.getElementById("hospitalList"),
  connectionType: document.getElementById("connectionType"),
  endpointInput: document.getElementById("endpointInput"),
  connectBtn: document.getElementById("connectBtn"),
  simulateCrashBtn: document.getElementById("simulateCrashBtn"),
  simulateWarningBtn: document.getElementById("simulateWarningBtn"),
  connectionBadge: document.getElementById("connectionBadge"),
  dataPreview: document.getElementById("dataPreview"),
  crashOverlay: document.getElementById("crashOverlay"),
  crashCoordinates: document.getElementById("crashCoordinates"),
  crashTimestamp: document.getElementById("crashTimestamp"),
  callContactBtn: document.getElementById("callContactBtn"),
  shareLocationBtn: document.getElementById("shareLocationBtn"),
  dismissCrashBtn: document.getElementById("dismissCrashBtn"),
  emergencyMessage: document.getElementById("emergencyMessage"),
  refreshHospitalsBtn: document.getElementById("refreshHospitalsBtn"),
  usePhoneGpsBtn: document.getElementById("usePhoneGpsBtn"),
};

function initProfile() {
  elements.driverName.textContent = demoProfile.driverName;
  elements.vehicleId.textContent = demoProfile.vehicleId;
}

function initMap() {
  state.map = L.map("map", { zoomControl: false }).setView(
    [state.lastPayload.latitude, state.lastPayload.longitude],
    15
  );

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap contributors',
  }).addTo(state.map);

  L.control.zoom({ position: "bottomright" }).addTo(state.map);

  state.riderMarker = L.marker([state.lastPayload.latitude, state.lastPayload.longitude])
    .addTo(state.map)
    .bindPopup("Rider current location");

  state.routeTrail = [[state.lastPayload.latitude, state.lastPayload.longitude]];
  state.routeLine = L.polyline(state.routeTrail, {
    color: "#2563eb",
    weight: 4,
    opacity: 0.7,
  }).addTo(state.map);
}

function formatTimestamp(date = new Date()) {
  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "medium",
  });
}

function toFixedCoord(value) {
  return Number(value).toFixed(5);
}

function distanceInKm(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const earthRadius = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return earthRadius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function setTileState(tile, stateName, label) {
  tile.dataset.state = stateName;
  tile.querySelector("strong").textContent = label;
}

function updateSummary(payload) {
  if (payload.crash) {
    elements.systemSummary.textContent =
      "Crash signal received. Emergency response actions are now active.";
    return;
  }

  if (!payload.helmet) {
    elements.systemSummary.textContent =
      "Helmet not detected. The rider should wear the helmet before continuing.";
    return;
  }

  if (payload.alcohol) {
    elements.systemSummary.textContent =
      "Alcohol detected. The system is warning against unsafe riding conditions.";
    return;
  }

  elements.systemSummary.textContent =
    "All systems normal. Helmet secured and ride conditions safe.";
}

function updateUI(payload) {
  state.lastPayload = payload;
  elements.latitudeValue.textContent = toFixedCoord(payload.latitude);
  elements.longitudeValue.textContent = toFixedCoord(payload.longitude);
  elements.lastUpdated.textContent = `Updated ${formatTimestamp()}`;

  setTileState(
    elements.helmetTile,
    payload.helmet ? "safe" : "warn",
    payload.helmet ? "Worn" : "Not Worn"
  );
  setTileState(
    elements.alcoholTile,
    payload.alcohol ? "danger" : "safe",
    payload.alcohol ? "Detected" : "Safe"
  );
  setTileState(
    elements.rideTile,
    payload.crash ? "danger" : "safe",
    payload.crash ? "Crash Detected" : "Safe"
  );

  updateSummary(payload);
  updateMap(payload);
  renderPayload(payload);
  maybeRefreshHospitals(payload);

  if (payload.crash) {
    triggerCrashFlow(payload);
  }
}

function updateMap(payload) {
  const coords = [payload.latitude, payload.longitude];
  state.riderMarker.setLatLng(coords);
  state.routeTrail.push(coords);
  if (state.routeTrail.length > 12) {
    state.routeTrail.shift();
  }
  state.routeLine.setLatLngs(state.routeTrail);
  state.map.panTo(coords, { animate: true, duration: 0.8 });
}

function renderPayload(payload) {
  elements.dataPreview.textContent = JSON.stringify(payload, null, 2);
}

async function fetchNearbyHospitals() {
  const { latitude, longitude } = state.lastPayload;
  elements.hospitalHighlight.textContent = "Loading nearby hospitals...";
  elements.hospitalList.innerHTML = "";

  const query = `
    [out:json];
    (
      node["amenity"="hospital"](around:5000,${latitude},${longitude});
      way["amenity"="hospital"](around:5000,${latitude},${longitude});
      relation["amenity"="hospital"](around:5000,${latitude},${longitude});
    );
    out center 5;
  `;

  try {
    const response = await fetch("https://overpass-api.de/api/interpreter", {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
      body: query,
    });

    if (!response.ok) {
      throw new Error(`Hospital lookup failed with status ${response.status}`);
    }

    const data = await response.json();
    const hospitals = (data.elements || [])
      .map((item) => {
        const hospitalLat = item.lat ?? item.center?.lat;
        const hospitalLon = item.lon ?? item.center?.lon;
        if (hospitalLat == null || hospitalLon == null) {
          return null;
        }

        const distance = distanceInKm(latitude, longitude, hospitalLat, hospitalLon);
        return {
          name: item.tags?.name || "Nearby hospital",
          latitude: hospitalLat,
          longitude: hospitalLon,
          distance,
        };
      })
      .filter(Boolean)
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 3);

    if (!hospitals.length) {
      throw new Error("No hospitals found nearby");
    }

    const nearest = hospitals[0];
    elements.hospitalHighlight.innerHTML = `
      <strong>${nearest.name}</strong><br>
      Approx. ${nearest.distance.toFixed(2)} km away from the rider.
    `;

    hospitals.forEach((hospital, index) => {
      const card = document.createElement("article");
      card.className = "hospital-card";
      card.innerHTML = `
        <div>
          <p>${index === 0 ? "Closest option" : "Nearby option"}</p>
          <strong>${hospital.name}</strong>
          <span>${hospital.distance.toFixed(2)} km away</span>
        </div>
      `;
      elements.hospitalList.appendChild(card);
    });

    renderHospitalMarker(nearest);
  } catch (error) {
    elements.hospitalHighlight.innerHTML = `
      <strong>Demo fallback active.</strong><br>
      Network lookup failed, so use this nearby example: CityCare Hospital, 1.8 km away.
    `;
    elements.hospitalList.innerHTML = `
      <article class="hospital-card">
        <div>
          <p>Fallback hospital</p>
          <strong>CityCare Hospital</strong>
          <span>1.80 km away</span>
        </div>
      </article>
      <article class="hospital-card">
        <div>
          <p>Fallback hospital</p>
          <strong>Metro Life Hospital</strong>
          <span>2.40 km away</span>
        </div>
      </article>
    `;
    renderHospitalMarker({
      name: "CityCare Hospital",
      latitude: latitude + 0.008,
      longitude: longitude + 0.006,
    });
  }
}

function maybeRefreshHospitals(payload, force = false) {
  const currentCoords = [payload.latitude, payload.longitude];
  if (!state.lastHospitalFetchCoords || force) {
    state.lastHospitalFetchCoords = currentCoords;
    fetchNearbyHospitals();
    return;
  }

  const [lastLat, lastLon] = state.lastHospitalFetchCoords;
  const movedKm = distanceInKm(lastLat, lastLon, payload.latitude, payload.longitude);
  if (movedKm >= 0.35) {
    state.lastHospitalFetchCoords = currentCoords;
    fetchNearbyHospitals();
  }
}

function renderHospitalMarker(hospital) {
  if (state.hospitalMarker) {
    state.map.removeLayer(state.hospitalMarker);
  }

  state.hospitalMarker = L.marker([hospital.latitude, hospital.longitude], {
    title: hospital.name,
  })
    .addTo(state.map)
    .bindPopup(`${hospital.name}<br>Nearest hospital`);
}

function startSimulation() {
  clearTimersAndConnections();
  state.connectionType = "simulation";
  elements.connectionBadge.textContent = "Simulation Mode";
  updateUI(state.lastPayload);

  state.pollTimer = window.setInterval(() => {
    const routePoint = routeSamples[simulatorIndex % routeSamples.length];
    simulatorIndex += 1;

    updateUI({
      helmet: !simulatorWarning,
      alcohol: simulatorWarning,
      crash: false,
      latitude: routePoint.latitude,
      longitude: routePoint.longitude,
    });
  }, 3500);
}

async function pollHttp(endpoint) {
  clearTimersAndConnections();
  state.connectionType = "http";
  elements.connectionBadge.textContent = "HTTP Polling";

  const fetchPayload = async () => {
    const response = await fetch(endpoint);
    if (!response.ok) {
      throw new Error(`HTTP error ${response.status}`);
    }
    const payload = await response.json();
    validatePayload(payload);
    updateUI(payload);
  };

  await fetchPayload();
  state.pollTimer = window.setInterval(async () => {
    try {
      await fetchPayload();
    } catch (error) {
      elements.connectionBadge.textContent = "HTTP Error";
      console.error(error);
    }
  }, 3000);
}

function connectWebSocket(endpoint) {
  clearTimersAndConnections();
  state.connectionType = "websocket";
  elements.connectionBadge.textContent = "WebSocket Live";
  state.socket = new WebSocket(endpoint);

  state.socket.addEventListener("open", () => {
    elements.connectionBadge.textContent = "WebSocket Connected";
  });

  state.socket.addEventListener("message", (event) => {
    const payload = JSON.parse(event.data);
    validatePayload(payload);
    updateUI(payload);
  });

  state.socket.addEventListener("close", () => {
    elements.connectionBadge.textContent = "WebSocket Closed";
  });

  state.socket.addEventListener("error", () => {
    elements.connectionBadge.textContent = "WebSocket Error";
  });
}

function validatePayload(payload) {
  const requiredKeys = ["helmet", "alcohol", "crash", "latitude", "longitude"];
  const isValid = requiredKeys.every((key) => key in payload);
  if (!isValid) {
    throw new Error("Incoming ESP32 payload is missing required fields.");
  }
}

function clearTimersAndConnections() {
  if (state.pollTimer) {
    window.clearInterval(state.pollTimer);
    state.pollTimer = null;
  }
  if (state.socket) {
    state.socket.close();
    state.socket = null;
  }
}

function triggerCrashFlow(payload) {
  elements.crashOverlay.classList.remove("hidden");
  elements.crashCoordinates.textContent = `${toFixedCoord(payload.latitude)}, ${toFixedCoord(payload.longitude)}`;
  elements.crashTimestamp.textContent = formatTimestamp();
  elements.emergencyMessage.textContent =
    "Emergency actions are simulated for demo use. No real call or message is sent automatically.";

  if (navigator.vibrate) {
    navigator.vibrate([250, 120, 250, 120, 400]);
  }

  playAlertTone();
}

function playAlertTone() {
  const audioContext = new (window.AudioContext || window.webkitAudioContext)();
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();

  oscillator.type = "sawtooth";
  oscillator.frequency.value = 880;
  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  gainNode.gain.setValueAtTime(0.001, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.12, audioContext.currentTime + 0.03);
  gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.7);

  oscillator.start();
  oscillator.stop(audioContext.currentTime + 0.7);
}

function dismissCrashOverlay() {
  elements.crashOverlay.classList.add("hidden");
  if (state.lastPayload.crash) {
    updateUI({ ...state.lastPayload, crash: false });
  }
}

function simulateCrash() {
  updateUI({
    ...state.lastPayload,
    crash: true,
  });
}

function toggleWarningState() {
  simulatorWarning = !simulatorWarning;
  updateUI({
    ...state.lastPayload,
    helmet: !simulatorWarning,
    alcohol: simulatorWarning,
    crash: false,
  });
}

async function shareLocation() {
  const shareText = `Smart Helmet Alert: Rider location ${toFixedCoord(state.lastPayload.latitude)}, ${toFixedCoord(state.lastPayload.longitude)}.`;
  try {
    if (navigator.share) {
      await navigator.share({
        title: "Smart Helmet Emergency Alert",
        text: shareText,
      });
      elements.emergencyMessage.textContent = "Location share sheet opened successfully.";
      return;
    }

    await navigator.clipboard.writeText(shareText);
    elements.emergencyMessage.textContent =
      "Location details copied to clipboard for quick sharing.";
  } catch (error) {
    elements.emergencyMessage.textContent =
      "Location sharing is blocked on this browser, but the emergency text is ready to send.";
  }
}

function wireEvents() {
  elements.connectBtn.addEventListener("click", async () => {
    const selectedType = elements.connectionType.value;
    const endpoint = elements.endpointInput.value.trim();

    try {
      if (selectedType === "simulation") {
        startSimulation();
      } else if (selectedType === "http") {
        if (!endpoint) {
          throw new Error("Enter the ESP32 HTTP URL first.");
        }
        await pollHttp(endpoint);
      } else if (selectedType === "websocket") {
        if (!endpoint) {
          throw new Error("Enter the ESP32 WebSocket URL first.");
        }
        connectWebSocket(endpoint);
      }
    } catch (error) {
      elements.connectionBadge.textContent = "Connection Failed";
      elements.emergencyMessage.textContent = error.message;
    }
  });

  elements.simulateCrashBtn.addEventListener("click", simulateCrash);
  elements.simulateWarningBtn.addEventListener("click", toggleWarningState);
  elements.dismissCrashBtn.addEventListener("click", dismissCrashOverlay);
  elements.refreshHospitalsBtn.addEventListener("click", fetchNearbyHospitals);
  elements.usePhoneGpsBtn.addEventListener("click", () => {
    if (!navigator.geolocation) {
      elements.emergencyMessage.textContent = "Geolocation is not supported on this browser.";
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        state.lastHospitalFetchCoords = null;
        updateUI({
          ...state.lastPayload,
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          crash: false,
        });
        elements.connectionBadge.textContent = "Phone GPS Active";
      },
      () => {
        elements.emergencyMessage.textContent = "Unable to access device GPS for this demo.";
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  });
  elements.shareLocationBtn.addEventListener("click", shareLocation);
  elements.callContactBtn.addEventListener("click", () => {
    elements.emergencyMessage.textContent = `Calling ${demoProfile.emergencyContact} (demo action).`;
    window.location.href = `tel:${demoProfile.emergencyContact}`;
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      return;
    }
    state.map.invalidateSize();
  });
}

function boot() {
  initProfile();
  initMap();
  wireEvents();
  updateUI(state.lastPayload);
  startSimulation();
}

boot();
