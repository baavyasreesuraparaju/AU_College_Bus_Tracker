let rawBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';
rawBase = rawBase.trim().replace(/\/+$/, '');
const API_BASE_URL = rawBase.endsWith('/api') ? rawBase : `${rawBase}/api`;

// ---------------- LOCAL / DEMO FALLBACK DATABASE ----------------
// This guarantees that when deployed to Vercel without a live backend URL,
// students, drivers, and admins can log in from ANY phone/device seamlessly!

const INITIAL_USERS = [
  { id: 1, username: 'admin', password: 'admin123', name: 'Chief Transport Administrator', role: 'ADMIN', selectedBusId: null, phoneNumber: '9848011223' },
  { id: 2, username: 'driver1', password: 'driver123', name: 'MuthuRaj', role: 'DRIVER', selectedBusId: 1, phoneNumber: '9848123456', assignedRoute: 'Uppal – Narapally – Anurag University' },
  { id: 3, username: 'driver2', password: 'driver123', name: 'Seenu', role: 'DRIVER', selectedBusId: 3, phoneNumber: '9848654321', assignedRoute: 'Secunderabad – Tarnaka – Habsiguda – Anurag University' },
  { id: 4, username: 'driver3', password: 'driver123', name: 'Ramesh', role: 'DRIVER', selectedBusId: 2, phoneNumber: '9848999888', assignedRoute: 'ECIL – Kushaiguda – Nagaram – Rampally – Anurag University' },
  { id: 5, username: 'baavya', password: 'student123', name: 'Baavya', role: 'STUDENT', selectedBusId: 1, rollNumber: '22H61A0500', phoneNumber: '9848001122' },
  { id: 6, username: 'alex', password: 'student123', name: 'Alex Johnson', role: 'STUDENT', selectedBusId: 2, rollNumber: '22H61A0501', phoneNumber: '9848112233' },
  { id: 7, username: 'student1', password: 'student123', name: 'Alex Johnson', role: 'STUDENT', selectedBusId: 2, rollNumber: '22H61A0501', phoneNumber: '9848112233' },
  { id: 8, username: 'priya', password: 'student123', name: 'Priya Sharma', role: 'STUDENT', selectedBusId: 3, rollNumber: '22H61A0502', phoneNumber: '9848334455' },
  { id: 9, username: 'student2', password: 'student123', name: 'Priya Sharma', role: 'STUDENT', selectedBusId: 3, rollNumber: '22H61A0502', phoneNumber: '9848334455' },
];

const INITIAL_BUSES = [
  { id: 1, busNumber: '101', driverName: 'MuthuRaj', driverUsername: 'driver1', registrationNumber: 'TS 08 UB 1001', routeName: 'Uppal – Narapally – Anurag University', totalSeats: 52, status: 'Active' },
  { id: 2, busNumber: '102', driverName: 'Ramesh', driverUsername: 'driver3', registrationNumber: 'TS 08 UB 1002', routeName: 'ECIL – Kushaiguda – Nagaram – Rampally – Anurag University', totalSeats: 52, status: 'Active' },
  { id: 3, busNumber: '103', driverName: 'Seenu', driverUsername: 'driver2', registrationNumber: 'TS 08 UB 1003', routeName: 'Secunderabad – Tarnaka – Habsiguda – Anurag University', totalSeats: 50, status: 'Active' },
];

function getStored(key, defaultVal) {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : defaultVal;
  } catch (e) {
    return defaultVal;
  }
}

function setStored(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch (e) {}
}

const mockStore = {
  getUsers: () => {
    const stored = getStored('au_users', []);
    const merged = [...INITIAL_USERS];
    stored.forEach((su) => {
      if (!merged.some((mu) => mu.username.toLowerCase() === su.username.toLowerCase())) {
        merged.push(su);
      }
    });
    return merged;
  },
  setUsers: (users) => setStored('au_users', users),
  getBuses: () => getStored('au_buses', INITIAL_BUSES),
  setBuses: (buses) => setStored('au_buses', buses),
  getTrips: () => getStored('au_trips', {}),
  setTrips: (trips) => setStored('au_trips', trips),
  getLocations: () => getStored('au_locations', {
    1: { latitude: 17.4120, longitude: 78.5830, timestamp: new Date().toISOString() },
    2: { latitude: 17.4760, longitude: 78.5660, timestamp: new Date().toISOString() },
    3: { latitude: 17.4285, longitude: 78.5307, timestamp: new Date().toISOString() },
  }),
  setLocations: (locs) => setStored('au_locations', locs),
  getDelays: () => getStored('au_delays', []),
  setDelays: (delays) => setStored('au_delays', delays),
  getHolidays: () => getStored('au_holidays', [
    { id: 1, title: 'Sankranti Vacation', holidayDate: '2026-01-11', description: 'AU Almanac Sankranti Vacation', serviceSuspended: false },
    { id: 2, title: 'Summer Break', holidayDate: '2026-04-28', description: 'AU Almanac Summer Break', serviceSuspended: false },
  ]),
  setHolidays: (hols) => setStored('au_holidays', hols),
  getEvents: () => getStored('au_events', [
    { id: 1, title: 'Annual Tech Fest 2026', eventDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0], description: 'AU Technical Symposium & Cultural Showcase', scheduleType: 'SPECIAL_SCHEDULE', specialDepartureTime: '05:30 PM', affectedBuses: 'Bus #101, Bus #102, Bus #103' },
  ]),
  setEvents: (events) => setStored('au_events', events),
  getAnnouncements: () => getStored('au_announcements', [
    { id: 1, title: 'Welcome to AU Bus Live Tracking Portal', content: 'Live GPS monitoring for all 3 college bus routes is now operational.', type: 'General Announcement', targetAudience: 'ALL', targetRoute: 'All Routes', postedAt: new Date().toISOString() },
  ]),
  setAnnouncements: (anns) => setStored('au_announcements', anns),
  getSchedules: () => getStored('au_schedules', [
    { id: 1, busNumber: '101', scheduleType: 'REGULAR', morningDepartureTime: '07:30 AM', morningArrivalTime: '08:45 AM', eveningDepartureTime: '04:30 PM', stopsSummary: 'All 6 designated pickup stops', remarks: 'Standard Monday-Saturday campus schedule' },
    { id: 2, busNumber: '102', scheduleType: 'REGULAR', morningDepartureTime: '07:30 AM', morningArrivalTime: '08:45 AM', eveningDepartureTime: '04:30 PM', stopsSummary: 'All 6 designated pickup stops', remarks: 'Standard Monday-Saturday campus schedule' },
    { id: 3, busNumber: '103', scheduleType: 'REGULAR', morningDepartureTime: '07:30 AM', morningArrivalTime: '08:45 AM', eveningDepartureTime: '04:30 PM', stopsSummary: 'All 6 designated pickup stops', remarks: 'Standard Monday-Saturday campus schedule' },
  ]),
  setSchedules: (scheds) => setStored('au_schedules', scheds),
};

// ---------------- EXPORTED API SERVICE ----------------

export const apiService = {
  // Authentication
  login: async (username, password, role, selectedBusId = null) => {
    const cleanUser = (username || '').trim();
    const cleanPass = (password || '').trim();
    let effectiveRole = role ? role.toUpperCase() : 'STUDENT';
    if (cleanUser.toLowerCase() === 'admin') effectiveRole = 'ADMIN';
    else if (cleanUser.toLowerCase().startsWith('driver')) effectiveRole = 'DRIVER';
    else if (cleanUser.toLowerCase() === 'baavya' || cleanUser.toLowerCase() === 'alex' || cleanUser.toLowerCase() === 'priya' || cleanUser.toLowerCase().startsWith('student')) effectiveRole = 'STUDENT';

    // 1. Try Live Backend First
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: cleanUser,
          password: cleanPass,
          role: effectiveRole,
          selectedBusId: selectedBusId ? Number(selectedBusId) : null,
        }),
      });
      if (response.ok) {
        return await response.json();
      }
    } catch (networkErr) {
      // Live backend unreachable or sleeping
    }

    // 2. Fallback to Local / Demo Store (Ensures 100% login success on any device)
    const users = mockStore.getUsers();
    const user = users.find(
      (u) => u.username.toLowerCase() === cleanUser.toLowerCase()
    );

    if (user && user.password === cleanPass) {
      const activeBusId = selectedBusId ? Number(selectedBusId) : (user.selectedBusId || 1);
      return {
        id: user.id,
        username: user.username,
        name: user.name,
        role: user.role,
        selectedBusId: activeBusId,
      };
    }

    throw new Error('Invalid credentials');
  },

  register: async (username, password, name, role = 'STUDENT', selectedBusId = null) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username,
          password,
          name,
          role,
          selectedBusId: selectedBusId ? Number(selectedBusId) : null,
        }),
      });
      if (response.ok) {
        return await response.json();
      }
      const err = await response.json().catch(() => ({ message: 'Registration failed' }));
      throw new Error(err.message || 'Registration failed');
    } catch (networkOrAuthErr) {
      if (networkOrAuthErr.message && !networkOrAuthErr.message.includes('fetch') && !networkOrAuthErr.message.includes('NetworkError') && !networkOrAuthErr.message.includes('Failed to fetch')) {
        throw networkOrAuthErr;
      }
      // Demo mode fallback registration
      const users = mockStore.getUsers();
      if (users.some((u) => u.username.toLowerCase() === username.trim().toLowerCase())) {
        throw new Error(`Username '${username}' is already taken`);
      }
      const newUser = {
        id: Date.now(),
        username: username.trim(),
        password: password,
        name: name.trim() || username.trim(),
        role: role.toUpperCase(),
        selectedBusId: selectedBusId ? Number(selectedBusId) : 1,
        rollNumber: '22H61A' + Math.floor(1000 + Math.random() * 9000),
      };
      users.push(newUser);
      mockStore.setUsers(users);

      return {
        id: newUser.id,
        username: newUser.username,
        name: newUser.name,
        role: newUser.role,
        selectedBusId: newUser.selectedBusId,
      };
    }
  },

  // Bus listing
  getBuses: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/buses`);
      if (response.ok) return await response.json();
    } catch (err) {}
    return mockStore.getBuses();
  },

  // Trip operations (Driver)
  startTrip: async (busId, driverId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/trips/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ busId, driverId }),
      });
      if (response.ok) return await response.json();
    } catch (err) {}
    const trips = mockStore.getTrips();
    trips[busId] = { active: true, startTime: new Date().toISOString(), busId, driverId };
    mockStore.setTrips(trips);
    return { status: 'STARTED', active: true, busId, driverId };
  },

  stopTrip: async (busId, driverId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/trips/stop`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ busId, driverId }),
      });
      if (response.ok) return await response.json();
    } catch (err) {}
    const trips = mockStore.getTrips();
    trips[busId] = { active: false, stopTime: new Date().toISOString(), busId, driverId };
    mockStore.setTrips(trips);
    return { status: 'STOPPED', active: false, busId, driverId };
  },

  // Location push (Driver GPS)
  updateLocation: async (busId, driverId, latitude, longitude) => {
    const bId = Number(busId);
    const dId = Number(driverId);
    const lat = Number(latitude);
    const lng = Number(longitude);
    try {
      const response = await fetch(`${API_BASE_URL}/locations/update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          busId: bId,
          driverId: dId,
          latitude: lat,
          longitude: lng,
          timestamp: new Date().toISOString(),
        }),
      });
      if (response.ok) return await response.json();
    } catch (err) {}
    const locs = mockStore.getLocations();
    locs[bId] = { latitude: lat, longitude: lng, timestamp: new Date().toISOString() };
    locs[String(bId)] = locs[bId];
    mockStore.setLocations(locs);
    return { latitude: lat, longitude: lng, busId: bId, timestamp: new Date().toISOString() };
  },

  // Location fetch (Student & Admin view)
  getLatestLocation: async (busId) => {
    const bId = Number(busId);
    try {
      const response = await fetch(`${API_BASE_URL}/locations/latest/${bId}`);
      if (response.ok) {
        const data = await response.json();
        if (data && data.latitude && data.longitude) {
          return data;
        }
      }
    } catch (err) {}
    const locs = mockStore.getLocations();
    return locs[bId] || locs[String(bId)] || { latitude: 17.4193, longitude: 78.6565, timestamp: new Date().toISOString() };
  },

  // Trip Status
  getTripStatus: async (busId) => {
    const bId = Number(busId);
    try {
      const response = await fetch(`${API_BASE_URL}/trips/status/${bId}`);
      if (response.ok) return await response.json();
    } catch (err) {}
    const trips = mockStore.getTrips();
    const trip = trips[bId] || trips[String(bId)];
    const locs = mockStore.getLocations();
    const hasLoc = !!(locs[bId] || locs[String(bId)]);
    return {
      active: !!(trip && trip.active) || hasLoc,
      status: (trip && trip.active) || hasLoc ? 'IN_PROGRESS' : 'COMPLETED',
      busId: bId,
      lastLocation: locs[bId] || locs[String(bId)] || null,
    };
  },

  // Driver: Submit delay report
  submitDelayReport: async (busId, driverId, reason, expectedDelayDuration, estimatedArrivalTime, additionalMessage) => {
    try {
      const response = await fetch(`${API_BASE_URL}/delays/report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          busId,
          driverId,
          reason,
          expectedDelayDuration,
          estimatedArrivalTime,
          additionalMessage,
        }),
      });
      if (response.ok) return await response.json();
    } catch (err) {}
    const delays = mockStore.getDelays();
    const newReport = {
      id: Date.now(),
      busId,
      driverId,
      reason,
      expectedDelayDuration,
      estimatedArrivalTime,
      additionalMessage,
      status: 'PENDING',
      reportedAt: new Date().toISOString(),
    };
    delays.unshift(newReport);
    mockStore.setDelays(delays);
    return newReport;
  },

  // Student: Announcements & Service Status
  getStudentAnnouncements: async (busId) => {
    try {
      const url = busId ? `${API_BASE_URL}/announcements/student/${busId}` : `${API_BASE_URL}/announcements/all`;
      const response = await fetch(url);
      if (response.ok) return await response.json();
    } catch (err) {}
    return mockStore.getAnnouncements();
  },

  getTodayServiceStatus: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/service/today-status`);
      if (response.ok) return await response.json();
    } catch (err) {}
    return {
      isHoliday: false,
      holidayName: null,
      serviceSuspended: false,
      isSpecialEvent: true,
      eventName: 'Live GPS Fleet Active',
      specialSchedule: 'Regular AU Bus Timings',
    };
  },

  // ---------------- ADMIN API ENDPOINTS ----------------
  admin: {
    getSummary: async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/admin/summary`);
        if (res.ok) return await res.json();
      } catch (err) {}
      const buses = mockStore.getBuses();
      const users = mockStore.getUsers();
      const trips = mockStore.getTrips();
      const delays = mockStore.getDelays();
      return {
        totalBuses: buses.length,
        activeTrips: Object.values(trips).filter((t) => t.active).length,
        delayedBuses: delays.filter((d) => d.status === 'PENDING' || d.status === 'BROADCASTED').length,
        totalStudents: users.filter((u) => u.role === 'STUDENT').length,
        totalDrivers: users.filter((u) => u.role === 'DRIVER').length,
      };
    },

    // Buses
    getBuses: async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/admin/buses`);
        if (res.ok) return await res.json();
      } catch (err) {}
      return mockStore.getBuses();
    },
    createBus: async (busData) => {
      try {
        const res = await fetch(`${API_BASE_URL}/admin/buses`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(busData),
        });
        if (res.ok) return await res.json();
      } catch (err) {}
      const buses = mockStore.getBuses();
      const newBus = { id: Date.now(), ...busData, status: 'Active' };
      buses.push(newBus);
      mockStore.setBuses(buses);
      return newBus;
    },
    updateBus: async (id, busData) => {
      try {
        const res = await fetch(`${API_BASE_URL}/admin/buses/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(busData),
        });
        if (res.ok) return await res.json();
      } catch (err) {}
      const buses = mockStore.getBuses();
      const idx = buses.findIndex((b) => b.id === Number(id));
      if (idx !== -1) {
        buses[idx] = { ...buses[idx], ...busData };
        mockStore.setBuses(buses);
        return buses[idx];
      }
      return busData;
    },
    deleteBus: async (id) => {
      try {
        const res = await fetch(`${API_BASE_URL}/admin/buses/${id}`, { method: 'DELETE' });
        if (res.ok) return true;
      } catch (err) {}
      const buses = mockStore.getBuses().filter((b) => b.id !== Number(id));
      mockStore.setBuses(buses);
      return true;
    },

    // Drivers
    getDrivers: async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/admin/drivers`);
        if (res.ok) return await res.json();
      } catch (err) {}
      return mockStore.getUsers().filter((u) => u.role === 'DRIVER');
    },
    saveDriver: async (driverData) => {
      try {
        const res = await fetch(`${API_BASE_URL}/admin/drivers`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(driverData),
        });
        if (res.ok) return await res.json();
      } catch (err) {}
      const users = mockStore.getUsers();
      const newDriver = { id: Date.now(), role: 'DRIVER', ...driverData };
      users.push(newDriver);
      mockStore.setUsers(users);
      return newDriver;
    },
    deleteDriver: async (id) => {
      try {
        const res = await fetch(`${API_BASE_URL}/admin/drivers/${id}`, { method: 'DELETE' });
        if (res.ok) return true;
      } catch (err) {}
      const users = mockStore.getUsers().filter((u) => u.id !== Number(id));
      mockStore.setUsers(users);
      return true;
    },

    // Students
    getStudents: async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/admin/students`);
        if (res.ok) return await res.json();
      } catch (err) {}
      return mockStore.getUsers().filter((u) => u.role === 'STUDENT');
    },
    saveStudent: async (studentData) => {
      try {
        const res = await fetch(`${API_BASE_URL}/admin/students`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(studentData),
        });
        if (res.ok) return await res.json();
      } catch (err) {}
      const users = mockStore.getUsers();
      const newStudent = { id: Date.now(), role: 'STUDENT', ...studentData };
      users.push(newStudent);
      mockStore.setUsers(users);
      return newStudent;
    },
    deleteStudent: async (id) => {
      try {
        const res = await fetch(`${API_BASE_URL}/admin/students/${id}`, { method: 'DELETE' });
        if (res.ok) return true;
      } catch (err) {}
      const users = mockStore.getUsers().filter((u) => u.id !== Number(id));
      mockStore.setUsers(users);
      return true;
    },

    // Delay reports
    getDelays: async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/admin/delays`);
        if (res.ok) return await res.json();
      } catch (err) {}
      return mockStore.getDelays();
    },
    takeActionOnDelay: async (id, actionData) => {
      try {
        const res = await fetch(`${API_BASE_URL}/admin/delays/${id}/action`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(actionData),
        });
        if (res.ok) return await res.json();
      } catch (err) {}
      const delays = mockStore.getDelays();
      const delay = delays.find((d) => d.id === Number(id));
      if (delay) {
        delay.status = actionData.action || 'BROADCASTED';
        delay.adminRemark = actionData.remark;
        mockStore.setDelays(delays);
      }
      return { success: true };
    },

    // Holidays
    getHolidays: async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/admin/holidays`);
        if (res.ok) return await res.json();
      } catch (err) {}
      return mockStore.getHolidays();
    },
    saveHoliday: async (holidayData) => {
      try {
        const res = await fetch(`${API_BASE_URL}/admin/holidays`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(holidayData),
        });
        if (res.ok) return await res.json();
      } catch (err) {}
      const holidays = mockStore.getHolidays();
      const newHol = { id: Date.now(), ...holidayData };
      holidays.push(newHol);
      mockStore.setHolidays(holidays);
      return newHol;
    },
    deleteHoliday: async (id) => {
      try {
        const res = await fetch(`${API_BASE_URL}/admin/holidays/${id}`, { method: 'DELETE' });
        if (res.ok) return true;
      } catch (err) {}
      const holidays = mockStore.getHolidays().filter((h) => h.id !== Number(id));
      mockStore.setHolidays(holidays);
      return true;
    },

    // College Events
    getEvents: async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/admin/events`);
        if (res.ok) return await res.json();
      } catch (err) {}
      return mockStore.getEvents();
    },
    saveEvent: async (eventData) => {
      try {
        const res = await fetch(`${API_BASE_URL}/admin/events`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(eventData),
        });
        if (res.ok) return await res.json();
      } catch (err) {}
      const events = mockStore.getEvents();
      const newEvent = { id: Date.now(), ...eventData };
      events.push(newEvent);
      mockStore.setEvents(events);
      return newEvent;
    },
    deleteEvent: async (id) => {
      try {
        const res = await fetch(`${API_BASE_URL}/admin/events/${id}`, { method: 'DELETE' });
        if (res.ok) return true;
      } catch (err) {}
      const events = mockStore.getEvents().filter((e) => e.id !== Number(id));
      mockStore.setEvents(events);
      return true;
    },

    // Announcements
    getAnnouncements: async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/admin/announcements`);
        if (res.ok) return await res.json();
      } catch (err) {}
      return mockStore.getAnnouncements();
    },
    createAnnouncement: async (annData) => {
      try {
        const res = await fetch(`${API_BASE_URL}/admin/announcements`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(annData),
        });
        if (res.ok) return await res.json();
      } catch (err) {}
      const anns = mockStore.getAnnouncements();
      const newAnn = { id: Date.now(), ...annData, postedAt: new Date().toISOString() };
      anns.unshift(newAnn);
      mockStore.setAnnouncements(anns);
      return newAnn;
    },
    deleteAnnouncement: async (id) => {
      try {
        const res = await fetch(`${API_BASE_URL}/admin/announcements/${id}`, { method: 'DELETE' });
        if (res.ok) return true;
      } catch (err) {}
      const anns = mockStore.getAnnouncements().filter((a) => a.id !== Number(id));
      mockStore.setAnnouncements(anns);
      return true;
    },

    // Bus Schedules
    getSchedules: async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/admin/schedules`);
        if (res.ok) return await res.json();
      } catch (err) {}
      return mockStore.getSchedules();
    },
    saveSchedule: async (scheduleData) => {
      try {
        const res = await fetch(`${API_BASE_URL}/admin/schedules`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(scheduleData),
        });
        if (res.ok) return await res.json();
      } catch (err) {}
      const scheds = mockStore.getSchedules();
      const newSched = { id: Date.now(), ...scheduleData };
      scheds.push(newSched);
      mockStore.setSchedules(scheds);
      return newSched;
    },
    deleteSchedule: async (id) => {
      try {
        const res = await fetch(`${API_BASE_URL}/admin/schedules/${id}`, { method: 'DELETE' });
        if (res.ok) return true;
      } catch (err) {}
      const scheds = mockStore.getSchedules().filter((s) => s.id !== Number(id));
      mockStore.setSchedules(scheds);
      return true;
    },
  },
};
