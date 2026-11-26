import React, { useState, useEffect, useRef } from 'react';
import { apiService } from '../services/apiService';
import { BUS_ROUTES, getRouteForBus } from '../services/routesData';

function DriverDashboard({ user, onLogout }) {
  const [buses, setBuses] = useState([]);
  const [selectedBusId, setSelectedBusId] = useState('');
  const [isTripActive, setIsTripActive] = useState(false);
  const [currentCoords, setCurrentCoords] = useState(null);
  const [lastSentTime, setLastSentTime] = useState(null);
  const [loading, setLoading] = useState(false);

  // Driver delay report modal states
  const [showDelayModal, setShowDelayModal] = useState(false);
  const [delayReason, setDelayReason] = useState('Heavy Traffic Jam');
  const [delayDuration, setDelayDuration] = useState('15 mins');
  const [delayEta, setDelayEta] = useState('09:15 AM');
  const [delayMessage, setDelayMessage] = useState('');
  const [delaySubmitting, setDelaySubmitting] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [statusMessage, setStatusMessage] = useState('Location sharing is currently inactive. Start trip to begin.');
  const [todayService, setTodayService] = useState(null);
  const [isHolidayBlocked, setIsHolidayBlocked] = useState(false);

  const handleSubmitDelay = async (e) => {
    e.preventDefault();
    if (!selectedBusId) {
      setErrorMessage('Please select a bus before reporting a delay.');
      return;
    }
    setDelaySubmitting(true);
    try {
      await apiService.submitDelayReport(
        Number(selectedBusId),
        user.id,
        delayReason,
        delayDuration,
        delayEta,
        delayMessage
      );
      setShowDelayModal(false);
      setToastMessage('✅ Delay report submitted to Admin! Revised ETA sent.');
      setTimeout(() => setToastMessage(''), 5000);
      setDelayMessage('');
    } catch (err) {
      setErrorMessage(err.message || 'Failed to submit delay report');
    } finally {
      setDelaySubmitting(false);
    }
  };

  const watchIdRef = useRef(null);
  const sendIntervalRef = useRef(null);
  const simIntervalRef = useRef(null);
  const latestPositionRef = useRef(null);
  const [isSimulating, setIsSimulating] = useState(false);

  // Load buses & holiday status
  useEffect(() => {
    loadBusesAndStatus();
    return () => {
      cleanupTracking();
    };
  }, []);

  const loadBusesAndStatus = async () => {
    try {
      const [busData, statusData] = await Promise.all([
        apiService.getBuses().catch(() => []),
        apiService.getTodayServiceStatus().catch(() => null)
      ]);
      setBuses(busData);
      if (busData.length > 0) {
        const myBus = busData.find(
          (b) => b.driverUsername === user.username ||
                 (user.selectedBusId && String(b.id) === String(user.selectedBusId)) ||
                 (b.driverName && user.name && b.driverName.toLowerCase().includes(user.name.toLowerCase()))
        );
        setSelectedBusId(String(myBus ? myBus.id : busData[0].id));
      }
      setTodayService(statusData);
      if (statusData && (statusData.todayServiceStatus === 'HOLIDAY_NO_SERVICE' || statusData.todayServiceStatus === 'EVENT_SUSPENDED')) {
        setIsHolidayBlocked(true);
      } else {
        setIsHolidayBlocked(false);
      }
    } catch (err) {
      console.error(err);
      setErrorMessage('Could not load buses. Make sure the backend server is running.');
    }
  };

  const cleanupTracking = () => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    if (sendIntervalRef.current) {
      clearInterval(sendIntervalRef.current);
      sendIntervalRef.current = null;
    }
    if (simIntervalRef.current) {
      clearInterval(simIntervalRef.current);
      simIntervalRef.current = null;
    }
    setIsSimulating(false);
  };

  const handleStartSimulation = async () => {
    if (!selectedBusId) {
      setErrorMessage('Please select a bus first.');
      return;
    }
    const activeBus = buses.find(b => String(b.id) === String(selectedBusId));
    const route = activeBus ? getRouteForBus(activeBus.id, activeBus.busNumber) : null;
    if (!route || !route.stops || route.stops.length === 0) {
      setErrorMessage('No route stops found to simulate.');
      return;
    }

    setLoading(true);
    setErrorMessage('');
    try {
      cleanupTracking();
      await apiService.startTrip(selectedBusId, user.id);

      // Generate intermediate waypoints between all stops for smooth realistic movement
      const waypoints = [];
      for (let i = 0; i < route.stops.length - 1; i++) {
        const s1 = route.stops[i];
        const s2 = route.stops[i + 1];
        const subSteps = 6;
        for (let s = 0; s < subSteps; s++) {
          waypoints.push({
            lat: s1.lat + ((s2.lat - s1.lat) * s) / subSteps,
            lng: s1.lng + ((s2.lng - s1.lng) * s) / subSteps,
            stopName: s1.name
          });
        }
      }
      const lastStop = route.stops[route.stops.length - 1];
      waypoints.push({ lat: lastStop.lat, lng: lastStop.lng, stopName: lastStop.name });

      let stepIdx = 0;
      const initial = waypoints[0];
      setCurrentCoords(initial);
      await apiService.updateLocation(selectedBusId, user.id, initial.lat, initial.lng);
      setLastSentTime(new Date().toLocaleTimeString());
      setIsTripActive(true);
      setIsSimulating(true);
      setStatusMessage('Simulated drive active: Bus is moving along designated route stops!');

      simIntervalRef.current = setInterval(async () => {
        stepIdx = (stepIdx + 1) % waypoints.length;
        const pt = waypoints[stepIdx];
        setCurrentCoords(pt);
        try {
          await apiService.updateLocation(selectedBusId, user.id, pt.lat, pt.lng);
          setLastSentTime(new Date().toLocaleTimeString());
          setStatusMessage(`Live Moving: passing ${pt.stopName}...`);
        } catch (e) {
          console.warn('Simulation update error:', e);
        }
      }, 3000);
    } catch (err) {
      setErrorMessage(err.message || 'Failed to start simulation.');
    } finally {
      setLoading(false);
    }
  };

  const handleStartTrip = async () => {
    if (isHolidayBlocked) {
      setErrorMessage(todayService?.serviceStatusMessage || 'Cannot enable GPS: College bus services are suspended today due to a holiday/event.');
      return;
    }

    if (!selectedBusId) {
      setErrorMessage('Please select a bus first.');
      return;
    }

    if (!('geolocation' in navigator)) {
      setErrorMessage('Geolocation is not supported by your browser.');
      return;
    }

    setLoading(true);
    setErrorMessage('');

    // Step 1: Verify and obtain actual GPS coordinates FIRST
    navigator.geolocation.getCurrentPosition(
      async (initialPos) => {
        const initialCoords = {
          lat: initialPos.coords.latitude,
          lng: initialPos.coords.longitude,
          accuracy: initialPos.coords.accuracy,
          heading: initialPos.coords.heading,
          speed: initialPos.coords.speed,
        };
        latestPositionRef.current = initialCoords;
        setCurrentCoords(initialCoords);

        try {
          // Step 2: Now that GPS is confirmed active, notify backend of trip start
          await apiService.startTrip(selectedBusId, user.id);

          // Transmit initial location immediately
          await apiService.updateLocation(
            selectedBusId,
            user.id,
            initialCoords.lat,
            initialCoords.lng
          );

          setLastSentTime(new Date().toLocaleString(undefined, {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true
          }));

          // Step 3: Continually watch GPS position changes
          watchIdRef.current = navigator.geolocation.watchPosition(
            (pos) => {
              const coords = {
                lat: pos.coords.latitude,
                lng: pos.coords.longitude,
                accuracy: pos.coords.accuracy,
                heading: pos.coords.heading,
                speed: pos.coords.speed,
              };
              latestPositionRef.current = coords;
              setCurrentCoords(coords);
            },
            (err) => {
              console.warn('GPS continuous watch issue:', err);
            },
            {
              enableHighAccuracy: true,
              timeout: 10000,
              maximumAge: 0
            }
          );

          // Step 4: Interval: send GPS updates to backend every 6 seconds
          sendIntervalRef.current = setInterval(async () => {
            if (latestPositionRef.current) {
              try {
                await apiService.updateLocation(
                  selectedBusId,
                  user.id,
                  latestPositionRef.current.lat,
                  latestPositionRef.current.lng
                );
                setLastSentTime(new Date().toLocaleString(undefined, {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit',
                  hour12: true
                }));
                setStatusMessage('Sharing live GPS coordinates with students.');
              } catch (err) {
                console.error('Failed to transmit location:', err);
              }
            }
          }, 6000);

          setIsTripActive(true);
          setStatusMessage('Sharing live GPS coordinates with students.');
        } catch (err) {
          setErrorMessage(err.message || 'Failed to start trip.');
        } finally {
          setLoading(false);
        }
      },
      (error) => {
        setLoading(false);
        console.error('GPS initial error:', error);
        if (error.code === 1) {
          setErrorMessage('Location permission denied! Please turn on device GPS and allow location access in your browser.');
        } else if (error.code === 2) {
          setErrorMessage('GPS position unavailable. Please enable device location/GPS to start sharing.');
        } else if (error.code === 3) {
          setErrorMessage('GPS request timed out. Please check your phone GPS signal and try again.');
        } else {
          setErrorMessage(`GPS error: ${error.message}`);
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 0
      }
    );
  };

  const handleStopTrip = async () => {
    setLoading(true);
    try {
      cleanupTracking();
      await apiService.stopTrip(selectedBusId, user.id);
      setIsTripActive(false);
      setStatusMessage('Trip has ended. Location sharing stopped.');
    } catch (err) {
      setErrorMessage(err.message || 'Failed to stop trip.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-container">
      <header className="dashboard-header driver-header">
        <div className="header-brand">
          <span className="brand-icon">🧑‍✈️</span>
          <div>
            <h2>AU Bus Live Tracker</h2>
            <small>Driver Portal • Driver: {user.name} ({user.username})</small>
          </div>
        </div>
        <button onClick={onLogout} className="btn-logout">Logout</button>
      </header>

      <main className="dashboard-content">
        {isHolidayBlocked && (
          <div className="service-alert-banner alert-suspended" style={{ marginBottom: '1.25rem' }}>
            <div className="banner-icon">🛑</div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#991b1b', fontWeight: 700 }}>
                Service Suspended: College Holiday / Campus Event
              </h3>
              <p style={{ margin: '4px 0 0', fontSize: '0.9rem', color: '#7f1d1d' }}>
                {todayService?.serviceStatusMessage || 'No college bus services are running today. GPS location sharing is locked.'}
              </p>
            </div>
          </div>
        )}

        {errorMessage && (
          <div className="alert alert-error">
            <strong>⚠️ Notice:</strong> {errorMessage}
          </div>
        )}

        {toastMessage && (
          <div className="alert alert-success" style={{ background: '#dcfce7', border: '1px solid #86efac', color: '#166534', padding: '0.8rem', borderRadius: '6px', marginBottom: '1rem' }}>
            {toastMessage}
          </div>
        )}

        <div className="card">
          <div className="form-group">
            <label htmlFor="assignedBus">Select Assigned Bus</label>
            <select
              id="assignedBus"
              value={selectedBusId}
              onChange={(e) => setSelectedBusId(e.target.value)}
              disabled={isTripActive}
            >
              {buses.map((b) => {
                const r = getRouteForBus(b.id, b.busNumber);
                return (
                  <option key={b.id} value={b.id}>
                    Bus #{b.busNumber} {r ? `(${r.routeName})` : ''}
                  </option>
                );
              })}
            </select>
          </div>

          {(() => {
            const activeBus = buses.find(b => String(b.id) === String(selectedBusId));
            const route = activeBus ? getRouteForBus(activeBus.id, activeBus.busNumber) : null;
            if (!route) return null;
            return (
              <div style={{ margin: '0.75rem 0 1.25rem', padding: '0.75rem', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '6px' }}>
                <div style={{ fontWeight: 600, color: '#166534', marginBottom: '4px' }}>
                  🛣️ Route: {route.routeName} (6 Designated Stops):
                </div>
                <div style={{ fontSize: '0.86rem', color: '#374151' }}>
                  {route.stops.map((s, i) => `${i + 1}. ${s.name}`).join(' ➔ ')}
                </div>
              </div>
            );
          })()}

          <div className="action-buttons" style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {!isTripActive ? (
              <>
                <button
                  onClick={handleStartTrip}
                  disabled={loading || isHolidayBlocked}
                  className="btn-primary btn-large btn-success"
                  style={{ flex: 1, minWidth: '180px', opacity: isHolidayBlocked ? 0.6 : 1, cursor: isHolidayBlocked ? 'not-allowed' : 'pointer' }}
                  title={isHolidayBlocked ? 'GPS sharing is disabled on holidays' : 'Start trip'}
                >
                  {loading ? 'Starting...' : isHolidayBlocked ? '🔒 GPS Disabled (Holiday)' : '🚀 Start Device GPS'}
                </button>
                <button
                  onClick={handleStartSimulation}
                  disabled={loading || isHolidayBlocked}
                  className="btn-primary btn-large"
                  style={{ flex: 1, minWidth: '180px', background: '#0284c7', borderColor: '#0369a1' }}
                  title="Simulate driving along route so students see the moving bus"
                >
                  {loading ? 'Starting...' : '▶️ Auto-Drive Simulation (Live Move)'}
                </button>
              </>
            ) : (
              <button
                onClick={handleStopTrip}
                disabled={loading}
                className="btn-primary btn-large btn-danger"
                style={{ flex: 1 }}
              >
                {loading ? 'Stopping...' : isSimulating ? '🛑 Stop Simulation' : '🛑 Stop Trip'}
              </button>
            )}

            <button
              onClick={() => setShowDelayModal(true)}
              className="btn-secondary btn-large"
              style={{ background: '#fef3c7', border: '1px solid #f59e0b', color: '#92400e', fontWeight: 600 }}
            >
              ⚠️ Report Delay to Admin
            </button>
          </div>
        </div>

        {/* DRIVER DELAY REPORT MODAL */}
        {showDelayModal && (
          <div className="modal-backdrop">
            <div className="modal-box">
              <div className="modal-header">
                <h3>⚠️ Report Trip Delay to Admin</h3>
                <button onClick={() => setShowDelayModal(false)} className="modal-close">✕</button>
              </div>
              <form onSubmit={handleSubmitDelay} className="modal-form">
                <div className="form-group">
                  <label>Selected Bus</label>
                  <input type="text" readOnly value={`Bus ${buses.find(b => String(b.id) === String(selectedBusId))?.busNumber || '102'}`} />
                </div>
                <div className="form-group">
                  <label>Reason for Delay *</label>
                  <select 
                    value={delayReason} 
                    onChange={(e) => setDelayReason(e.target.value)}
                    required
                  >
                    <option value="Heavy Traffic Jam">Heavy Traffic Jam</option>
                    <option value="Engine / Mechanical Issue">Engine / Mechanical Issue</option>
                    <option value="Road Construction / Diversion">Road Construction / Diversion</option>
                    <option value="Flat Tyre / Puncture">Flat Tyre / Puncture</option>
                    <option value="Severe Weather / Waterlogging">Severe Weather / Waterlogging</option>
                    <option value="Other">Other Reason</option>
                  </select>
                </div>

                <div className="form-row">
                  <div className="form-group flex-1">
                    <label>Expected Delay Duration *</label>
                    <input 
                      type="text" 
                      required 
                      placeholder="e.g. 15 mins" 
                      value={delayDuration} 
                      onChange={(e) => setDelayDuration(e.target.value)} 
                    />
                  </div>
                  <div className="form-group flex-1">
                    <label>Estimated Arrival Time (ETA) *</label>
                    <input 
                      type="text" 
                      required 
                      placeholder="e.g. 9:15 AM" 
                      value={delayEta} 
                      onChange={(e) => setDelayEta(e.target.value)} 
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Additional Message / Driver Note</label>
                  <textarea 
                    rows="3" 
                    placeholder="Provide details about current location or situation..."
                    value={delayMessage}
                    onChange={(e) => setDelayMessage(e.target.value)}
                  />
                </div>

                <div className="modal-actions">
                  <button type="button" onClick={() => setShowDelayModal(false)} className="btn-secondary">
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary" disabled={delaySubmitting}>
                    {delaySubmitting ? 'Sending to Admin...' : 'Send Delay Alert'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className="card">
          <h3>Live GPS Status</h3>
          <div className="status-banner-grid">
            <div className={`status-pill ${isTripActive ? 'pill-active' : 'pill-inactive'}`}>
              <span className="status-dot"></span>
              {isTripActive ? 'GPS TRANSMISSION: ACTIVE' : 'GPS TRANSMISSION: STOPPED'}
            </div>
            <div className="status-info">
              <strong>Status:</strong> {statusMessage}
            </div>
            {lastSentTime && (
              <div className="status-info">
                <strong>Last Sent to Server:</strong> {lastSentTime}
              </div>
            )}
          </div>

          <div className="gps-readout">
            <div className="coord-box">
              <span className="label">Latitude</span>
              <span className="value">{currentCoords ? currentCoords.lat.toFixed(6) : '--'}</span>
            </div>
            <div className="coord-box">
              <span className="label">Longitude</span>
              <span className="value">{currentCoords ? currentCoords.lng.toFixed(6) : '--'}</span>
            </div>
            <div className="coord-box">
              <span className="label">Accuracy</span>
              <span className="value">{currentCoords ? `±${Math.round(currentCoords.accuracy)}m` : '--'}</span>
            </div>
          </div>
        </div>

        <div className="card note-card">
          <h4>📱 Driver Operating Guidelines:</h4>
          <ul>
            <li>Ensure <strong>Location / GPS</strong> is turned ON on your smartphone.</li>
            <li>When the browser asks <em>"Allow this site to access your location?"</em>, tap <strong>Allow</strong>.</li>
            <li>
              <strong>Browser Limitation Note:</strong> Mobile web browsers (Chrome/Safari) throttle or freeze background timers when the screen locks or when switching apps. 
              Keep this browser tab open and your phone screen active during the trip to ensure uninterrupted GPS transmission.
            </li>
          </ul>
        </div>
      </main>
    </div>
  );
}

export default DriverDashboard;
