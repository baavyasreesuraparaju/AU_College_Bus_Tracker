const API_BASE_URL = 'http://localhost:8080/api';

export const apiService = {
  // Authentication
  login: async (username, password, role, selectedBusId = null) => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        username, 
        password, 
        role, 
        selectedBusId: selectedBusId ? Number(selectedBusId) : null 
      }),
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({ message: 'Login failed' }));
      throw new Error(err.message || 'Login failed');
    }
    return response.json();
  },

  register: async (username, password, name, role = 'STUDENT', selectedBusId = null) => {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        username, 
        password, 
        name, 
        role, 
        selectedBusId: selectedBusId ? Number(selectedBusId) : null 
      }),
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({ message: 'Registration failed' }));
      throw new Error(err.message || 'Registration failed');
    }
    return response.json();
  },

  // Bus listing
  getBuses: async () => {
    const response = await fetch(`${API_BASE_URL}/buses`);
    if (!response.ok) {
      throw new Error('Failed to fetch buses');
    }
    return response.json();
  },

  // Trip operations (Driver)
  startTrip: async (busId, driverId) => {
    const response = await fetch(`${API_BASE_URL}/trips/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ busId, driverId }),
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({ message: 'Failed to start trip' }));
      throw new Error(err.message || 'Failed to start trip');
    }
    return response.json();
  },

  stopTrip: async (busId, driverId) => {
    const response = await fetch(`${API_BASE_URL}/trips/stop`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ busId, driverId }),
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({ message: 'Failed to stop trip' }));
      throw new Error(err.message || 'Failed to stop trip');
    }
    return response.json();
  },

  // Location push (Driver GPS)
  updateLocation: async (busId, driverId, latitude, longitude) => {
    const response = await fetch(`${API_BASE_URL}/locations/update`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        busId,
        driverId,
        latitude,
        longitude,
        timestamp: new Date().toISOString()
      }),
    });
    if (!response.ok) {
      throw new Error('Failed to update GPS location');
    }
    return response.json();
  },

  // Location fetch (Student & Admin view)
  getLatestLocation: async (busId) => {
    const response = await fetch(`${API_BASE_URL}/locations/latest/${busId}`);
    if (!response.ok) {
      throw new Error('Failed to retrieve location');
    }
    return response.json();
  },

  // Trip Status
  getTripStatus: async (busId) => {
    const response = await fetch(`${API_BASE_URL}/trips/status/${busId}`);
    if (!response.ok) {
      throw new Error('Failed to retrieve trip status');
    }
    return response.json();
  },

  // Driver: Submit delay report
  submitDelayReport: async (busId, driverId, reason, expectedDelayDuration, estimatedArrivalTime, additionalMessage) => {
    const response = await fetch(`${API_BASE_URL}/delays/report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        busId,
        driverId,
        reason,
        expectedDelayDuration,
        estimatedArrivalTime,
        additionalMessage
      })
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({ message: 'Failed to submit delay report' }));
      throw new Error(err.message || 'Failed to submit delay report');
    }
    return response.json();
  },

  // Student: Get Announcements and Holiday/Event status
  getStudentAnnouncements: async (busId) => {
    const url = busId 
      ? `${API_BASE_URL}/announcements/student/${busId}`
      : `${API_BASE_URL}/announcements/all`;
    const response = await fetch(url);
    if (!response.ok) return [];
    return response.json();
  },

  getTodayServiceStatus: async () => {
    const response = await fetch(`${API_BASE_URL}/service/today-status`);
    if (!response.ok) return null;
    return response.json();
  },

  // ---------------- ADMIN API ENDPOINTS ----------------
  admin: {
    getSummary: async () => {
      const res = await fetch(`${API_BASE_URL}/admin/summary`);
      if (!res.ok) throw new Error('Failed to fetch admin summary');
      return res.json();
    },

    // Buses
    getBuses: async () => {
      const res = await fetch(`${API_BASE_URL}/admin/buses`);
      if (!res.ok) throw new Error('Failed to fetch buses');
      return res.json();
    },
    createBus: async (busData) => {
      const res = await fetch(`${API_BASE_URL}/admin/buses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(busData),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ message: 'Failed to create bus' }));
        throw new Error(err.message || 'Failed to create bus');
      }
      return res.json();
    },
    updateBus: async (id, busData) => {
      const res = await fetch(`${API_BASE_URL}/admin/buses/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(busData),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ message: 'Failed to update bus' }));
        throw new Error(err.message || 'Failed to update bus');
      }
      return res.json();
    },
    deleteBus: async (id) => {
      const res = await fetch(`${API_BASE_URL}/admin/buses/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete bus');
      return true;
    },

    // Drivers
    getDrivers: async () => {
      const res = await fetch(`${API_BASE_URL}/admin/drivers`);
      if (!res.ok) throw new Error('Failed to fetch drivers');
      return res.json();
    },
    saveDriver: async (driverData) => {
      const res = await fetch(`${API_BASE_URL}/admin/drivers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(driverData),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ message: 'Failed to save driver' }));
        throw new Error(err.message || 'Failed to save driver');
      }
      return res.json();
    },
    deleteDriver: async (id) => {
      const res = await fetch(`${API_BASE_URL}/admin/drivers/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete driver');
      return true;
    },

    // Students
    getStudents: async () => {
      const res = await fetch(`${API_BASE_URL}/admin/students`);
      if (!res.ok) throw new Error('Failed to fetch students');
      return res.json();
    },
    saveStudent: async (studentData) => {
      const res = await fetch(`${API_BASE_URL}/admin/students`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(studentData),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ message: 'Failed to save student' }));
        throw new Error(err.message || 'Failed to save student');
      }
      return res.json();
    },
    deleteStudent: async (id) => {
      const res = await fetch(`${API_BASE_URL}/admin/students/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete student');
      return true;
    },

    // Delay reports
    getDelays: async () => {
      const res = await fetch(`${API_BASE_URL}/admin/delays`);
      if (!res.ok) throw new Error('Failed to fetch delay reports');
      return res.json();
    },
    takeActionOnDelay: async (id, actionData) => {
      const res = await fetch(`${API_BASE_URL}/admin/delays/${id}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(actionData),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ message: 'Failed to process delay report' }));
        throw new Error(err.message || 'Failed to process delay report');
      }
      return res.json();
    },

    // Holidays
    getHolidays: async () => {
      const res = await fetch(`${API_BASE_URL}/admin/holidays`);
      if (!res.ok) throw new Error('Failed to fetch holidays');
      return res.json();
    },
    saveHoliday: async (holidayData) => {
      const res = await fetch(`${API_BASE_URL}/admin/holidays`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(holidayData),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ message: 'Failed to save holiday' }));
        throw new Error(err.message || 'Failed to save holiday');
      }
      return res.json();
    },
    deleteHoliday: async (id) => {
      const res = await fetch(`${API_BASE_URL}/admin/holidays/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete holiday');
      return true;
    },

    // College Events
    getEvents: async () => {
      const res = await fetch(`${API_BASE_URL}/admin/events`);
      if (!res.ok) throw new Error('Failed to fetch events');
      return res.json();
    },
    saveEvent: async (eventData) => {
      const res = await fetch(`${API_BASE_URL}/admin/events`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(eventData),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ message: 'Failed to save event' }));
        throw new Error(err.message || 'Failed to save event');
      }
      return res.json();
    },
    deleteEvent: async (id) => {
      const res = await fetch(`${API_BASE_URL}/admin/events/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete event');
      return true;
    },

    // Announcements
    getAnnouncements: async () => {
      const res = await fetch(`${API_BASE_URL}/admin/announcements`);
      if (!res.ok) throw new Error('Failed to fetch announcements');
      return res.json();
    },
    createAnnouncement: async (annData) => {
      const res = await fetch(`${API_BASE_URL}/admin/announcements`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(annData),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ message: 'Failed to publish announcement' }));
        throw new Error(err.message || 'Failed to publish announcement');
      }
      return res.json();
    },
    deleteAnnouncement: async (id) => {
      const res = await fetch(`${API_BASE_URL}/admin/announcements/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete announcement');
      return true;
    },

    // Bus Schedules
    getSchedules: async () => {
      const res = await fetch(`${API_BASE_URL}/admin/schedules`);
      if (!res.ok) throw new Error('Failed to fetch schedules');
      return res.json();
    },
    saveSchedule: async (scheduleData) => {
      const res = await fetch(`${API_BASE_URL}/admin/schedules`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(scheduleData),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ message: 'Failed to save schedule' }));
        throw new Error(err.message || 'Failed to save schedule');
      }
      return res.json();
    },
    deleteSchedule: async (id) => {
      const res = await fetch(`${API_BASE_URL}/admin/schedules/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete schedule');
      return true;
    }
  }
};
