import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { apiService } from '../services/apiService';
import { getRouteForBus } from '../services/routesData';

// Fix default Leaflet icon paths
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom Bus Marker Icon with bottom badge
const createBusIcon = (busNumber = '102') => {
  return new L.DivIcon({
    className: 'custom-bus-marker',
    html: `
      <div style="position: relative; width: 44px; height: 44px; display: flex; align-items: center; justify-content: center;">
        <div class="pulse-ring-bus"></div>
        <div style="background-color: #2563eb; color: white; width: 42px; height: 42px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 22px; box-shadow: 0 4px 10px rgba(0,0,0,0.35); border: 3px solid white; position: relative; z-index: 2;">
          🚌
        </div>
        <div class="marker-badge-bus">Bus #${busNumber}</div>
      </div>
    `,
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    popupAnchor: [0, -22]
  });
};

// Student Live Location Pin Marker (with emerald pin and top label)
const createStudentIcon = (studentName = 'You') => {
  return new L.DivIcon({
    className: 'custom-student-marker',
    html: `
      <div style="position: relative; width: 44px; height: 44px; display: flex; align-items: center; justify-content: center;">
        <div class="pulse-ring-student"></div>
        <div style="background: linear-gradient(135deg, #10b981, #047857); color: white; width: 38px; height: 38px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 22px; box-shadow: 0 4px 12px rgba(4,120,87,0.45); border: 3px solid white; position: relative; z-index: 3;">
          📍
        </div>
        <div class="marker-badge-student">You (Student)</div>
      </div>
    `,
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    popupAnchor: [0, -24]
  });
};

// Helper function to create designated stop icons (1 through 6)
const createStopIcon = (stopNumber, isDestination = false) => {
  const bg = isDestination ? '#16a34a' : '#1e3a8a';
  const icon = isDestination ? '🎓' : stopNumber;
  return new L.DivIcon({
    className: 'custom-stop-marker',
    html: `<div style="background-color: ${bg}; color: white; width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 700; border: 2.5px solid white; box-shadow: 0 3px 8px rgba(0,0,0,0.3);">${icon}</div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -15]
  });
};

// Component to fit route stops ONCE when bus is selected, preserving user's manual zoom
function MapBoundsFitter({ stops, selectedBusId }) {
  const map = useMap();
  const fittedBusIdRef = useRef(null);

  useEffect(() => {
    if (!map || !stops || stops.length === 0) return;
    // Fit bounds only once per route; never override user's manual zoom/pinch
    if (fittedBusIdRef.current === String(selectedBusId)) return;

    try {
      const points = stops.map((s) => [s.lat, s.lng]);
      const bounds = L.latLngBounds(points);
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 14 });
      fittedBusIdRef.current = String(selectedBusId);
    } catch (e) {
      console.warn('Map fit bounds failed:', e);
    }
  }, [stops, selectedBusId, map]);

  return null;
}

// Controller to smoothly pan to the bus when user requests
function MapCenterController({ centerTrigger, busCoords }) {
  const map = useMap();
  useEffect(() => {
    if (centerTrigger > 0 && busCoords && busCoords[0] && busCoords[1]) {
      map.flyTo(busCoords, Math.max(map.getZoom(), 15), { duration: 0.8 });
    }
  }, [centerTrigger, busCoords, map]);
  return null;
}

function StudentDashboard({ user, onLogout }) {
  const [buses, setBuses] = useState([]);
  const [selectedBusId, setSelectedBusId] = useState(
    user.selectedBusId ? String(user.selectedBusId) : ''
  );
  const [currentLocation, setCurrentLocation] = useState(null);
  const [studentLocation, setStudentLocation] = useState(null);
  const [tripActive, setTripActive] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [loadingBuses, setLoadingBuses] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [statusMessage, setStatusMessage] = useState('Tracking your registered bus live location...');
  const [announcements, setAnnouncements] = useState([]);
  const [todayService, setTodayService] = useState(null);
  const [centerTrigger, setCenterTrigger] = useState(0);
  const pollIntervalRef = useRef(null);

  // Fetch buses, announcements, and today's holiday/event service status on mount
  useEffect(() => {
    loadBuses();
    loadAnnouncementsAndStatus();
  }, []);

  const loadAnnouncementsAndStatus = async () => {
    try {
      const activeBus = buses.find((b) => String(b.id) === String(selectedBusId));
      const [annList, svc] = await Promise.all([
        apiService.getStudentAnnouncements(selectedBusId).catch(() => []),
        apiService.getTodayServiceStatus().catch(() => null)
      ]);
      const twoHoursAgo = Date.now() - 2 * 60 * 60 * 1000;
      const validAnnouncements = (annList || []).filter((ann) => {
        // 1. Strict Bus targeting check: if announcement is for a specific bus, MUST match this student's bus
        if (ann.targetBusId != null && String(ann.targetBusId) !== String(selectedBusId)) {
          return false;
        }
        if (ann.targetType === 'SPECIFIC_BUS' && ann.targetBusId != null && String(ann.targetBusId) !== String(selectedBusId)) {
          return false;
        }

        // 2. Strict Route targeting check: if announcement is for a specific route, MUST match this student's bus route
        const targetRoute = ann.affectedRoute || ann.targetRoute;
        if ((ann.targetType === 'ROUTE_STUDENTS' || ann.targetType === 'SPECIFIC_ROUTE') && targetRoute) {
          const studentRoute = (activeBus && activeBus.routeName) ? activeBus.routeName.toLowerCase() : '';
          const targetR = targetRoute.toLowerCase().trim();
          if (!studentRoute.includes(targetR) && !targetR.includes(studentRoute)) {
            return false;
          }
        }

        // 3. Auto-expire delay announcements after 2 hours
        const isDelay = ann.category === 'BUS_DELAY' || ann.category === 'Bus Delay';
        if (!isDelay) return true;
        if (!ann.publishedAt && !ann.createdAt) return false;
        const pubTime = new Date(ann.publishedAt || ann.createdAt).getTime();
        return !isNaN(pubTime) && pubTime > twoHoursAgo;
      });
      setAnnouncements(validAnnouncements);
      setTodayService(svc);
    } catch (e) {
      console.warn('Error loading student notices:', e);
    }
  };

  // Re-poll announcements & service status when selectedBusId changes and every 5 seconds
  useEffect(() => {
    loadAnnouncementsAndStatus();
    const annInterval = setInterval(loadAnnouncementsAndStatus, 5000);
    return () => clearInterval(annInterval);
  }, [selectedBusId]);

  const loadBuses = async () => {
    try {
      setLoadingBuses(true);
      const data = await apiService.getBuses();
      setBuses(data);
      if (!selectedBusId && data.length > 0) {
        setSelectedBusId(String(user.selectedBusId || data[0].id));
      }
    } catch (err) {
      console.error(err);
      setStatusMessage('Error loading available buses. Please ensure backend is running.');
    } finally {
      setLoadingBuses(false);
    }
  };

  // Obtain student device GPS location right away on mount and update
  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setStudentLocation({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude
          });
        },
        (err) => {
          console.warn('Could not read student location:', err);
        },
        { enableHighAccuracy: true, timeout: 10000 }
      );

      const watchId = navigator.geolocation.watchPosition(
        (pos) => {
          setStudentLocation({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude
          });
        },
        null,
        { enableHighAccuracy: true, timeout: 10000 }
      );

      return () => {
        navigator.geolocation.clearWatch(watchId);
      };
    }
  }, []);

  // Poll location every 3 seconds for instant driver GPS synchronization
  useEffect(() => {
    if (!selectedBusId) return;

    fetchLocationAndStatus(selectedBusId);

    if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
    pollIntervalRef.current = setInterval(() => {
      fetchLocationAndStatus(selectedBusId);
    }, 3000);

    return () => {
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
    };
  }, [selectedBusId]);

  // Helper to format date and time in user's local timezone
  const formatDateTime = (rawTimestamp) => {
    if (!rawTimestamp) return null;
    try {
      let parsedDate = new Date(rawTimestamp);
      if (isNaN(parsedDate.getTime())) {
        return rawTimestamp;
      }
      return parsedDate.toLocaleString(undefined, {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
      });
    } catch {
      return String(rawTimestamp);
    }
  };

  const fetchLocationAndStatus = async (busId) => {
    try {
      const [tripStatus, loc] = await Promise.all([
        apiService.getTripStatus(busId).catch(() => ({ active: false })),
        apiService.getLatestLocation(busId).catch(() => null)
      ]);

      const activeLocation = loc || (tripStatus ? tripStatus.lastLocation : null);

      if (activeLocation && activeLocation.latitude && activeLocation.longitude) {
        setCurrentLocation({
          lat: Number(activeLocation.latitude),
          lng: Number(activeLocation.longitude),
          timestamp: activeLocation.timestamp
        });
        setLastUpdated(formatDateTime(activeLocation.timestamp));
        setTripActive(true);
        setStatusMessage('Live location sharing is active! Bus is currently on the move.');
      } else if (tripStatus && tripStatus.active) {
        setTripActive(true);
        setStatusMessage('Trip started, awaiting first GPS signal from driver.');
      } else {
        setTripActive(false);
        setStatusMessage('The bus is currently not on a trip. Location sharing is inactive.');
      }
    } catch (err) {
      console.error('Error fetching live data:', err);
    }
  };

  const handleManualRefresh = async () => {
    setIsRefreshing(true);

    // 1. Re-read student device GPS
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setStudentLocation({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude
          });
        },
        null,
        { enableHighAccuracy: true, timeout: 6000 }
      );
    }

    // 2. Refresh live bus status and coordinates
    if (selectedBusId) {
      await fetchLocationAndStatus(selectedBusId);
    }

    setTimeout(() => {
      setIsRefreshing(false);
    }, 600);
  };

  const selectedBus = buses.find((b) => String(b.id) === String(selectedBusId));
  const activeRoute = getRouteForBus(selectedBusId, selectedBus ? selectedBus.busNumber : null);
  const routePolyline = activeRoute ? activeRoute.stops.map((s) => [s.lat, s.lng]) : [];

  // Fallback initial location: first stop of the route if bus hasn't transmitted yet
  const startingStop = activeRoute && activeRoute.stops.length > 0 ? activeRoute.stops[0] : null;
  const rawBusCoords = currentLocation
    ? [currentLocation.lat, currentLocation.lng]
    : startingStop
    ? [startingStop.lat, startingStop.lng]
    : [17.4719, 78.5475];

  // Offset logic: if student and bus coordinates are within 25 meters, offset bus icon slightly to the north-east so BOTH are clearly visible
  let busDisplayCoords = [...rawBusCoords];
  let studentDisplayCoords = studentLocation ? [studentLocation.lat, studentLocation.lng] : null;

  if (studentLocation && Math.abs(rawBusCoords[0] - studentLocation.lat) < 0.0003 && Math.abs(rawBusCoords[1] - studentLocation.lng) < 0.0003) {
    busDisplayCoords = [rawBusCoords[0] + 0.00035, rawBusCoords[1] + 0.00035];
  }

  const defaultCenter = [17.4450, 78.6100];
  const busNumberStr = selectedBus ? selectedBus.busNumber : '102';

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div className="header-brand">
          <span className="brand-icon">🚌</span>
          <div>
            <h2>AU Bus Live Tracker</h2>
            <small>Student Portal • Welcome, {user.name} ({user.username})</small>
          </div>
        </div>
        <button onClick={onLogout} className="btn-logout">Logout</button>
      </header>

      <main className="dashboard-content">
        {/* TODAY'S HOLIDAY OR EVENT STATUS BANNER */}
        {todayService && (todayService.todayServiceStatus === 'HOLIDAY_NO_SERVICE' || todayService.todayServiceStatus === 'EVENT_SUSPENDED' || todayService.status === 'SUSPENDED') && (
          <div className="service-alert-banner alert-suspended">
            <div className="banner-icon">🛑</div>
            <div>
              <h3>College Bus Service Suspended Today</h3>
              <p>{todayService.serviceStatusMessage || 'No college bus services are available today due to holiday/event. Regular transport will resume tomorrow.'}</p>
            </div>
          </div>
        )}

        {todayService && (todayService.todayServiceStatus === 'SPECIAL_TIMINGS' || todayService.todayServiceStatus === 'SPECIAL_EVENT' || todayService.status === 'SPECIAL_SCHEDULE') && (
          <div className="service-alert-banner alert-special">
            <div className="banner-icon">🎉</div>
            <div>
              <h3>Special Bus Schedule Notice</h3>
              <p>
                {todayService.serviceStatusMessage || 'Special timings or schedule active today.'}
                {todayService.specialArrivalTime ? ` • Expected Arrival: ${todayService.specialArrivalTime}` : ''}
                {todayService.specialDepartureTime ? ` • Campus Departure: ${todayService.specialDepartureTime}` : ''}
              </p>
            </div>
          </div>
        )}

        {/* ACTIVE ANNOUNCEMENTS / DELAY NOTICES FOR THIS STUDENT */}
        {announcements.length > 0 && (
          <div className="announcements-feed">
            {announcements.map((ann) => (
              <div 
                key={ann.id} 
                className={`student-ann-item ${ann.isUrgent ? 'ann-urgent' : ''} ${ann.category === 'BUS_DELAY' ? 'ann-delay' : ''}`}
              >
                <div className="ann-badge">
                  {ann.category === 'BUS_DELAY' && '⚠️ BUS DELAY NOTICE'}
                  {ann.category === 'HOLIDAY_NOTICE' && '🏖️ HOLIDAY NOTICE'}
                  {ann.category === 'COLLEGE_EVENT' && '🎉 EVENT NOTICE'}
                  {ann.category === 'SCHEDULE_CHANGE' && '⏱️ SCHEDULE REVISED'}
                  {ann.category === 'BUS_CANCELLATION' && '🛑 BUS CANCELLED'}
                  {(!ann.category || ann.category === 'GENERAL_ANNOUNCEMENT') && '📢 ANNOUNCEMENT'}
                </div>
                <h4>{ann.title}</h4>
                <p>{ann.message}</p>
                {ann.targetRoute && (
                  <div className="ann-meta">Affected Route: <strong>{ann.targetRoute}</strong></div>
                )}
              </div>
            ))}
          </div>
        )}

        <div className="card bus-selector-card">
          <div className="form-group inline">
            <div>
              <span style={{ fontSize: '0.9rem', color: '#6b7280' }}>Your Registered Bus: </span>
              <strong style={{ fontSize: '1.25rem', color: '#1d4ed8' }}>
                Bus #{busNumberStr}
              </strong>
              {activeRoute && (
                <span style={{ marginLeft: '10px', color: '#374151', fontSize: '0.95rem', fontWeight: 600 }}>
                  — {activeRoute.routeName}
                </span>
              )}
            </div>
            <div style={{ marginLeft: 'auto', display: 'flex', gap: '8px' }}>
              <button 
                type="button"
                onClick={() => setCenterTrigger((prev) => prev + 1)} 
                className="btn-secondary" 
                style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                title="Pan map to bus location"
              >
                <span>🎯</span>
                <span>Center on Bus</span>
              </button>
              <button 
                onClick={handleManualRefresh} 
                className="btn-secondary" 
                style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                disabled={isRefreshing}
              >
                <span className={isRefreshing ? 'spin-icon' : ''}>🔄</span>
                {isRefreshing ? 'Refreshing...' : 'Refresh Location'}
              </button>
            </div>
          </div>

          <div className="status-banner-grid">
            <div className={`status-pill ${tripActive ? 'pill-active' : 'pill-inactive'}`}>
              <span className="status-dot"></span>
              {tripActive ? 'Location Sharing: ACTIVE' : 'Location Sharing: INACTIVE'}
            </div>
            {selectedBus && (
              <div className="status-info">
                <strong>Assigned Driver:</strong> {selectedBus.driverName ? `🧑‍✈️ ${selectedBus.driverName}` : '⚠️ Unassigned'}
              </div>
            )}
            {selectedBus && selectedBus.registrationNumber && (
              <div className="status-info">
                <strong>Bus Reg #:</strong> {selectedBus.registrationNumber}
              </div>
            )}
            <div className="status-info">
              <strong>Status:</strong> {statusMessage}
            </div>
            {lastUpdated && (
              <div className="status-info">
                <strong>Last Location Update:</strong> {lastUpdated}
              </div>
            )}
          </div>
        </div>

        <div className="card map-card">
          <MapContainer
            center={defaultCenter}
            zoom={12}
            scrollWheelZoom={true}
            style={{ height: '540px', width: '100%', borderRadius: '8px' }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {/* Fit all 6 designated stops ONCE per selected bus without resetting user zoom */}
            {activeRoute && activeRoute.stops && (
              <MapBoundsFitter
                stops={activeRoute.stops}
                selectedBusId={selectedBusId}
              />
            )}

            {/* Smoothly pans to bus when Center on Bus is clicked */}
            <MapCenterController
              centerTrigger={centerTrigger}
              busCoords={busDisplayCoords}
            />

            {/* Blue bold dashed line showing the 6 designated stops route to Anurag University */}
            {routePolyline.length > 0 && (
              <Polyline
                positions={routePolyline}
                color="#1d4ed8"
                weight={5}
                opacity={0.85}
                dashArray="10, 10"
              />
            )}

            {/* The 6 Designated Route Stops */}
            {activeRoute &&
              activeRoute.stops.map((stop, idx) => {
                const isDestination = idx === activeRoute.stops.length - 1;
                return (
                  <Marker
                    key={stop.id}
                    position={[stop.lat, stop.lng]}
                    icon={createStopIcon(idx + 1, isDestination)}
                  >
                    <Popup>
                      <div style={{ padding: '4px' }}>
                        <div style={{ fontWeight: 'bold', fontSize: '1rem', color: isDestination ? '#16a34a' : '#1e3a8a' }}>
                          Stop #{idx + 1}: {stop.name}
                        </div>
                        <div style={{ color: '#4b5563', fontSize: '0.86rem', marginTop: '3px' }}>
                          📍 {stop.landmark}
                        </div>
                        {isDestination && (
                          <div style={{ color: '#16a34a', fontWeight: 'bold', marginTop: '6px', fontSize: '0.9rem' }}>
                            🎓 Destination: Anurag University
                          </div>
                        )}
                      </div>
                    </Popup>
                  </Marker>
                );
              })}

            {/* 1. Student's Own Live Location Pin (ONLY in Student Dashboard) */}
            {studentDisplayCoords && (
              <Marker position={studentDisplayCoords} icon={createStudentIcon(user.name)}>
                <Popup>
                  <div>
                    <strong style={{ color: '#047857', fontSize: '1rem' }}>📍 You Are Here</strong>
                    <br />
                    <span>Student: {user.name}</span>
                    <br />
                    <small>Watch Bus #{busNumberStr} approaching your stop.</small>
                  </div>
                </Popup>
              </Marker>
            )}

            {/* 2. Bus Marker (Bus Logo symbol) - Only shown when bus is actively streaming */}
            {tripActive && busDisplayCoords && (
              <Marker position={busDisplayCoords} icon={createBusIcon(busNumberStr)}>
                <Popup>
                  <div>
                    <strong>Bus #{busNumberStr}</strong>
                    <br />
                    Status: 🟢 Live Sharing Active
                    <br />
                    Latitude: {busDisplayCoords[0].toFixed(5)}
                    <br />
                    Longitude: {busDisplayCoords[1].toFixed(5)}
                    {lastUpdated && (
                      <>
                        <br />
                        Updated at: {lastUpdated}
                      </>
                    )}
                  </div>
                </Popup>
              </Marker>
            )}
          </MapContainer>
        </div>

        {/* 6 Designated Route Stops Cards */}
        {activeRoute && (
          <div className="card route-stops-card">
            <div className="route-header-info">
              <h3>📍 Route Designated Stops (6 Stops to Anurag University)</h3>
              <p>Bus #{busNumberStr} follows this route with 6 designated pickup stops:</p>
            </div>
            <div className="stops-timeline">
              {activeRoute.stops.map((stop, index) => {
                const isDestination = index === activeRoute.stops.length - 1;
                return (
                  <div key={stop.id} className={`stop-item ${isDestination ? 'destination' : ''}`}>
                    <div className="stop-number">{isDestination ? '🎓' : index + 1}</div>
                    <div className="stop-name">{stop.name}</div>
                    <div className="stop-landmark">{stop.landmark}</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default StudentDashboard;
