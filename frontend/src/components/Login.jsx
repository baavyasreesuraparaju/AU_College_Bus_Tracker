import React, { useState, useEffect } from 'react';
import { apiService } from '../services/apiService';
import { BUS_ROUTES, getRouteForBus } from '../services/routesData';

function Login({ onLoginSuccess }) {
  const [role, setRole] = useState('STUDENT'); // 'STUDENT' or 'DRIVER'
  const [isRegistering, setIsRegistering] = useState(false);
  const [buses, setBuses] = useState([]);
  const [selectedBusId, setSelectedBusId] = useState('');
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // Load available buses for student selection
  useEffect(() => {
    loadBuses();
  }, []);

  const loadBuses = async () => {
    try {
      const data = await apiService.getBuses();
      setBuses(data);
      if (data.length > 0) {
        setSelectedBusId(String(data[0].id));
      }
    } catch (err) {
      console.warn('Could not load buses yet:', err);
    }
  };

  const handleRoleChange = (newRole) => {
    setRole(newRole);
    if (newRole !== 'STUDENT') {
      setIsRegistering(false); // Only students self-register
    }
    setError('');
    setSuccess('');
  };

  const handleToggleMode = () => {
    setIsRegistering(!isRegistering);
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (role === 'STUDENT' && !selectedBusId) {
      setError('Please select your bus');
      return;
    }

    if (isRegistering) {
      if (password !== confirmPassword) {
        setError('Passwords do not match');
        return;
      }
      if (password.length < 4) {
        setError('Password must be at least 4 characters long');
        return;
      }

      setLoading(true);
      try {
        const data = await apiService.register(
          username,
          password,
          name,
          'STUDENT',
          selectedBusId
        );
        onLoginSuccess(data);
      } catch (err) {
        setError(err.message || 'Registration failed.');
      } finally {
        setLoading(false);
      }
    } else {
      setLoading(true);
      try {
        const busToPass = role === 'STUDENT' ? selectedBusId : null;
        const data = await apiService.login(username, password, role, busToPass);
        onLoginSuccess(data);
      } catch (err) {
        setError(err.message || 'Invalid credentials or role');
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="bus-icon">🚌</div>
          <h2>AU Bus Live Tracker</h2>
          <p>
            {isRegistering
              ? 'Create a new student account'
              : 'Select your role and sign in to continue'}
          </p>
        </div>

        <div className="role-switch">
          <button
            type="button"
            className={role === 'STUDENT' ? 'active' : ''}
            onClick={() => handleRoleChange('STUDENT')}
          >
            🎓 Student
          </button>
          <button
            type="button"
            className={role === 'DRIVER' ? 'active' : ''}
            onClick={() => handleRoleChange('DRIVER')}
          >
            🧑‍✈️ Driver
          </button>
          <button
            type="button"
            className={role === 'ADMIN' ? 'active' : ''}
            onClick={() => handleRoleChange('ADMIN')}
          >
            🛡️ Admin
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit} className="login-form">
          {/* Ask which bus ONLY for student (in both registration and login) */}
          {role === 'STUDENT' && (
            <div className="form-group">
              <label>Select Your Bus</label>
              <select
                required
                value={selectedBusId}
                onChange={(e) => setSelectedBusId(e.target.value)}
              >
                {buses.length === 0 ? (
                  <option value="">Loading buses...</option>
                ) : (
                  buses.map((bus) => {
                    const route = getRouteForBus(bus.id, bus.busNumber);
                    return (
                      <option key={bus.id} value={bus.id}>
                        Bus #{bus.busNumber} {route ? `— ${route.routeName}` : `(${bus.driverName || 'Driver'})`}
                      </option>
                    );
                  })
                )}
              </select>
            </div>
          )}

          {isRegistering && (
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. John Doe"
              />
            </div>
          )}

          <div className="form-group">
            <label>Username / ID</label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={role === 'STUDENT' ? 'Enter student username' : 'Enter driver username'}
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
            />
          </div>

          {isRegistering && (
            <div className="form-group">
              <label>Confirm Password</label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm your password"
              />
            </div>
          )}

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading
              ? isRegistering
                ? 'Creating Account...'
                : 'Logging in...'
              : isRegistering
              ? 'Register Student Account'
              : `Log In as ${role === 'STUDENT' ? 'Student' : role === 'DRIVER' ? 'Driver' : 'Administrator'}`}
          </button>
        </form>

        {role === 'STUDENT' && (
          <div className="auth-mode-toggle">
            {isRegistering ? (
              <span>
                Already have an account?
                <button type="button" className="link-btn" onClick={handleToggleMode}>
                  Log In
                </button>
              </span>
            ) : (
              <span>
                Don't have an account?
                <button type="button" className="link-btn" onClick={handleToggleMode}>
                  Register here
                </button>
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Login;
