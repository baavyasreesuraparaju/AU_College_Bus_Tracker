import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { apiService } from '../services/apiService';
import { BUS_ROUTES, getRouteForBus } from '../services/routesData';

// Custom bus icon for live tracking
const createBusPin = (busNumber, status) => {
  const isDelayed = status === 'DELAYED';
  const bg = isDelayed ? '#ea580c' : '#2563eb';
  return new L.DivIcon({
    className: 'custom-bus-marker',
    html: `
      <div style="position: relative; width: 44px; height: 44px; display: flex; align-items: center; justify-content: center;">
        <div style="background-color: ${bg}; color: white; width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 20px; box-shadow: 0 4px 10px rgba(0,0,0,0.35); border: 3px solid white;">
          🚌
        </div>
        <div style="position: absolute; bottom: -18px; background: #111827; color: white; padding: 2px 6px; border-radius: 10px; font-size: 11px; font-weight: bold; white-space: nowrap; box-shadow: 0 2px 4px rgba(0,0,0,0.3);">
          Bus #${busNumber}
        </div>
      </div>
    `,
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    popupAnchor: [0, -22]
  });
};

const createStopPin = (num, isDest) => {
  return new L.DivIcon({
    className: 'custom-stop-marker',
    html: `<div style="background-color: ${isDest ? '#16a34a' : '#374151'}; color: white; width: 26px; height: 26px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; border: 2px solid white; box-shadow: 0 2px 5px rgba(0,0,0,0.25);">${isDest ? '🎓' : num}</div>`,
    iconSize: [26, 26],
    iconAnchor: [13, 13]
  });
};

export default function AdminDashboard({ user, onLogout }) {
  // Navigation active tab
  const [activeTab, setActiveTab] = useState('dashboard');

  // Summary Metrics
  const [summary, setSummary] = useState({
    totalBuses: 0,
    activeBuses: 0,
    availableDrivers: 0,
    delayedBuses: 0,
    totalStudents: 0,
    todayServiceStatus: 'ACTIVE'
  });

  // Data states
  const [buses, setBuses] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [students, setStudents] = useState([]);
  const [delayReports, setDelayReports] = useState([]);
  const [holidays, setHolidays] = useState([]);
  const [events, setEvents] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [schedules, setSchedules] = useState([]);

  // Live tracking locations cache: { [busId]: { latitude, longitude, timestamp, active } }
  const [liveLocations, setLiveLocations] = useState({});
  const [selectedMapBusId, setSelectedMapBusId] = useState(null);

  // Loading & Feedback
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState({ message: '', type: '' });

  // Filters & Search
  const [busSearch, setBusSearch] = useState('');
  const [busStatusFilter, setBusStatusFilter] = useState('ALL');
  const [studentSearch, setStudentSearch] = useState('');
  const [studentRouteFilter, setStudentRouteFilter] = useState('ALL');

  // Modals state
  const [busModalOpen, setBusModalOpen] = useState(false);
  const [editingBus, setEditingBus] = useState(null);
  const [busForm, setBusForm] = useState({
    busNumber: '',
    registrationNumber: '',
    routeName: '',
    driverId: '',
    seatingCapacity: 45,
    status: 'ACTIVE'
  });

  const [driverModalOpen, setDriverModalOpen] = useState(false);
  const [editingDriver, setEditingDriver] = useState(null);
  const [driverForm, setDriverForm] = useState({
    name: '',
    username: '',
    password: '',
    phoneNumber: '',
    assignedRoute: '',
    busId: ''
  });

  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [studentForm, setStudentForm] = useState({
    name: '',
    username: '',
    password: '',
    rollNumber: '',
    assignedRoute: '',
    selectedBusId: ''
  });

  // Delay action modal
  const [delayModalOpen, setDelayModalOpen] = useState(false);
  const [activeDelay, setActiveDelay] = useState(null);
  const [delayActionForm, setDelayActionForm] = useState({
    confirmedArrivalTime: '',
    notificationMessage: '',
    targetAudience: 'ROUTE_STUDENTS',
    updateBusStatus: true
  });

  // Holiday modal
  const [holidayModalOpen, setHolidayModalOpen] = useState(false);
  const [editingHoliday, setEditingHoliday] = useState(null);
  const [holidayForm, setHolidayForm] = useState({
    holidayName: '',
    holidayDate: '',
    description: '',
    busServiceAvailable: false,
    specialTimings: ''
  });

  // Event modal
  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [eventForm, setEventForm] = useState({
    eventName: '',
    eventDate: '',
    description: '',
    serviceStatus: 'SPECIAL_SCHEDULE',
    specialDepartureTime: '17:30',
    specialArrivalTime: '08:45',
    operatingRoutes: '',
    operatingBuses: ''
  });

  // Announcement modal
  const [announcementModalOpen, setAnnouncementModalOpen] = useState(false);
  const [announcementForm, setAnnouncementForm] = useState({
    title: '',
    message: '',
    category: 'GENERAL_ANNOUNCEMENT',
    targetRoute: '',
    targetBusId: '',
    targetAudience: 'ALL_STUDENTS',
    isUrgent: false,
    scheduledFor: ''
  });

  // Schedule modal
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState(null);
  const [scheduleForm, setScheduleForm] = useState({
    busId: '',
    routeName: '',
    departureTime: '08:00',
    arrivalTime: '09:00',
    stops: 'ECIL, Kushaiguda, Cherlapally, Rampally, Ghatkesar, Anurag University',
    scheduleType: 'REGULAR',
    applicableDate: '',
    notes: ''
  });

  // Initial load
  useEffect(() => {
    loadAllData();
  }, []);

  // Poll live locations periodically when in live tracking view or dashboard
  useEffect(() => {
    if (activeTab === 'tracking' || activeTab === 'dashboard') {
      pollLiveLocations();
      const interval = setInterval(pollLiveLocations, 5000);
      return () => clearInterval(interval);
    }
  }, [activeTab, buses]);

  const showToast = (msg, type = 'success') => {
    setFeedback({ message: msg, type });
    setTimeout(() => setFeedback({ message: '', type: '' }), 4500);
  };

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [sum, bList, dList, sList, delList, hList, eList, aList, schList] = await Promise.all([
        apiService.admin.getSummary().catch(() => null),
        apiService.admin.getBuses().catch(() => []),
        apiService.admin.getDrivers().catch(() => []),
        apiService.admin.getStudents().catch(() => []),
        apiService.admin.getDelays().catch(() => []),
        apiService.admin.getHolidays().catch(() => []),
        apiService.admin.getEvents().catch(() => []),
        apiService.admin.getAnnouncements().catch(() => []),
        apiService.admin.getSchedules().catch(() => [])
      ]);

      if (sum) setSummary(sum);
      const normalizedBuses = (bList || []).map((b) => {
        const driverId = b.assignedDriver ? b.assignedDriver.id : (b.driverId || null);
        const driverName = b.assignedDriver ? b.assignedDriver.name : (b.driverName || null);
        const driverUsername = b.assignedDriver ? b.assignedDriver.username : (b.driverUsername || null);
        return {
          ...b,
          driverId,
          driverName: driverName || null,
          driverUsername: driverUsername || null,
          routeName: b.routeName || 'College Route',
          status: b.status ? b.status.toUpperCase() : 'ACTIVE'
        };
      });
      setBuses(normalizedBuses);

      const normalizedDrivers = (dList || []).map((d) => {
        const assignedBus = (normalizedBuses || []).find((b) => 
          (b.driverId && String(b.driverId) === String(d.id)) ||
          (b.driverUsername && b.driverUsername.toLowerCase() === (d.username || '').toLowerCase()) ||
          (d.selectedBusId && String(b.id) === String(d.selectedBusId))
        );
        return {
          ...d,
          busId: assignedBus ? assignedBus.id : (d.selectedBusId || d.busId || null),
          assignedBusNumber: assignedBus ? assignedBus.busNumber : (d.selectedBusNumber || null),
          assignedRoute: assignedBus ? assignedBus.routeName : (d.assignedRoute || null)
        };
      });
      setDrivers(normalizedDrivers);
      setStudents(sList || []);
      const twoHoursAgo = Date.now() - 2 * 60 * 60 * 1000;
      const normalizedDelays = (delList || [])
        .map((d) => {
          const matchedBus = (bList || []).find((b) => b.id === (d.bus ? d.bus.id : d.busId));
          const resolvedBusNumber = d.busNumber || (d.bus ? d.bus.busNumber : '') || (matchedBus ? matchedBus.busNumber : '');
          const resolvedRouteName = d.routeName || (d.bus ? d.bus.routeName : '') || (matchedBus ? matchedBus.routeName : 'College Route');
          return {
            ...d,
            busNumber: resolvedBusNumber,
            routeName: resolvedRouteName,
            adminActionStatus: d.adminActionStatus || d.status || 'PENDING'
          };
        })
        .filter((d) => {
          if (!d.reportedAt) return false;
          const reportTime = new Date(d.reportedAt).getTime();
          return !isNaN(reportTime) && reportTime > twoHoursAgo;
        });
      setDelayReports(normalizedDelays);
      setHolidays(hList || []);
      setEvents(eList || []);
      setAnnouncements(aList || []);
      setSchedules(schList || []);
    } catch (err) {
      console.error('Failed to load admin data:', err);
      showToast('Error connecting to backend APIs', 'error');
    } finally {
      setLoading(false);
    }
  };

  const pollLiveLocations = async () => {
    if (!buses || buses.length === 0) return;
    const locMap = {};
    for (const b of buses) {
      try {
        const trip = await apiService.getTripStatus(b.id);
        if (trip && trip.active) {
          const loc = await apiService.getLatestLocation(b.id);
          let fresh = true;
          if (loc && loc.timestamp) {
            const diffMin = (Date.now() - new Date(loc.timestamp).getTime()) / 60000;
            if (diffMin > 15) fresh = false;
          }
          if (loc && loc.latitude && fresh) {
            locMap[b.id] = {
              lat: loc.latitude,
              lng: loc.longitude,
              timestamp: loc.timestamp,
              active: true
            };
          } else {
            locMap[b.id] = {
              lat: loc ? loc.latitude : null,
              lng: loc ? loc.longitude : null,
              timestamp: loc ? loc.timestamp : null,
              active: false
            };
          }
        } else if (trip && trip.lastLocation) {
          locMap[b.id] = {
            lat: trip.lastLocation.latitude,
            lng: trip.lastLocation.longitude,
            timestamp: trip.lastLocation.timestamp,
            active: false
          };
        }
      } catch (e) {
        // quiet catch
      }
    }
    setLiveLocations(locMap);
  };

  // ----------------- BUS CRUD -----------------
  const handleOpenBusModal = (bus = null) => {
    if (bus) {
      setEditingBus(bus);
      setBusForm({
        busNumber: bus.busNumber || '',
        registrationNumber: bus.registrationNumber || '',
        routeName: bus.routeName || '',
        driverId: bus.driverId ? String(bus.driverId) : '',
        seatingCapacity: bus.seatingCapacity || 45,
        status: bus.status || 'ACTIVE'
      });
    } else {
      setEditingBus(null);
      setBusForm({
        busNumber: '',
        registrationNumber: '',
        routeName: 'ECIL -> Kushaiguda -> Anurag University',
        driverId: '',
        seatingCapacity: 45,
        status: 'ACTIVE'
      });
    }
    setBusModalOpen(true);
  };

  const handleSaveBus = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        busNumber: busForm.busNumber,
        registrationNumber: busForm.registrationNumber,
        routeName: busForm.routeName,
        driverId: busForm.driverId ? Number(busForm.driverId) : null,
        assignedDriverId: busForm.driverId ? Number(busForm.driverId) : null,
        seatingCapacity: Number(busForm.seatingCapacity),
        status: busForm.status
      };
      if (editingBus) {
        await apiService.admin.updateBus(editingBus.id, payload);
        showToast(`Bus #${busForm.busNumber} updated successfully!`);
      } else {
        await apiService.admin.createBus(payload);
        showToast(`Bus #${busForm.busNumber} added successfully!`);
      }
      setBusModalOpen(false);
      loadAllData();
    } catch (err) {
      showToast(err.message || 'Operation failed', 'error');
    }
  };

  const handleDeleteBus = async (id, num) => {
    if (!window.confirm(`Are you sure you want to delete Bus #${num}?`)) return;
    try {
      await apiService.admin.deleteBus(id);
      showToast(`Bus #${num} removed`);
      loadAllData();
    } catch (err) {
      showToast(err.message || 'Failed to delete bus', 'error');
    }
  };

  // ----------------- DRIVER CRUD -----------------
  const handleOpenDriverModal = (driver = null) => {
    if (driver) {
      setEditingDriver(driver);
      setDriverForm({
        name: driver.name || '',
        username: driver.username || '',
        password: '',
        phoneNumber: driver.phoneNumber || '',
        assignedRoute: driver.assignedRoute || '',
        busId: driver.busId ? String(driver.busId) : ''
      });
    } else {
      setEditingDriver(null);
      setDriverForm({
        name: '',
        username: '',
        password: '',
        phoneNumber: '',
        assignedRoute: '',
        busId: ''
      });
    }
    setDriverModalOpen(true);
  };

  const handleSaveDriver = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        id: editingDriver ? editingDriver.id : null,
        name: driverForm.name,
        username: driverForm.username,
        password: driverForm.password || (editingDriver ? null : 'driver123'),
        role: 'DRIVER',
        phoneNumber: driverForm.phoneNumber,
        assignedRoute: driverForm.assignedRoute,
        busId: driverForm.busId ? Number(driverForm.busId) : null,
        selectedBusId: driverForm.busId ? Number(driverForm.busId) : null
      };
      await apiService.admin.saveDriver(payload);
      showToast(`Driver ${driverForm.name} saved successfully!`);
      setDriverModalOpen(false);
      loadAllData();
    } catch (err) {
      showToast(err.message || 'Failed to save driver', 'error');
    }
  };

  const handleDeleteDriver = async (id, name) => {
    if (!window.confirm(`Delete driver ${name}?`)) return;
    try {
      await apiService.admin.deleteDriver(id);
      showToast(`Driver ${name} removed`);
      loadAllData();
    } catch (err) {
      showToast(err.message || 'Failed to delete driver', 'error');
    }
  };

  // ----------------- STUDENT CRUD -----------------
  const handleOpenStudentModal = (student = null) => {
    if (student) {
      setEditingStudent(student);
      setStudentForm({
        name: student.name || '',
        username: student.username || '',
        password: '',
        rollNumber: student.rollNumber || '',
        assignedRoute: student.assignedRoute || '',
        selectedBusId: student.selectedBusId ? String(student.selectedBusId) : ''
      });
    } else {
      setEditingStudent(null);
      setStudentForm({
        name: '',
        username: '',
        password: '',
        rollNumber: '',
        assignedRoute: '',
        selectedBusId: ''
      });
    }
    setStudentModalOpen(true);
  };

  const handleSaveStudent = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        id: editingStudent ? editingStudent.id : null,
        name: studentForm.name,
        username: studentForm.username,
        password: studentForm.password || (editingStudent ? null : 'student123'),
        role: 'STUDENT',
        rollNumber: studentForm.rollNumber,
        assignedRoute: studentForm.assignedRoute,
        selectedBusId: studentForm.selectedBusId ? Number(studentForm.selectedBusId) : null
      };
      await apiService.admin.saveStudent(payload);
      showToast(`Student ${studentForm.name} saved successfully!`);
      setStudentModalOpen(false);
      loadAllData();
    } catch (err) {
      showToast(err.message || 'Failed to save student', 'error');
    }
  };

  const handleDeleteStudent = async (id, name) => {
    if (!window.confirm(`Remove student record for ${name}?`)) return;
    try {
      await apiService.admin.deleteStudent(id);
      showToast(`Student record removed`);
      loadAllData();
    } catch (err) {
      showToast(err.message || 'Failed to delete student', 'error');
    }
  };

  // ----------------- DELAY ACTION -----------------
  const handleOpenDelayAction = (delay) => {
    setActiveDelay(delay);
    const busNum = delay.busNumber || '102';
    const route = delay.routeName || 'College Route';
    setDelayActionForm({
      confirmedArrivalTime: delay.estimatedArrivalTime || '09:15 AM',
      notificationMessage: `Bus ${busNum} on the ${route} is delayed due to ${delay.reason || 'heavy traffic'}. The revised arrival time is ${delay.estimatedArrivalTime || '09:15 AM'}. Please plan accordingly.`,
      targetAudience: 'ROUTE_STUDENTS',
      updateBusStatus: true
    });
    setDelayModalOpen(true);
  };

  const handleProcessDelay = async (e) => {
    e.preventDefault();
    if (!activeDelay) return;
    try {
      await apiService.admin.takeActionOnDelay(activeDelay.id, delayActionForm);
      showToast(`Delay broadcasted to students and bus marked as Delayed!`);
      setDelayModalOpen(false);
      loadAllData();
    } catch (err) {
      showToast(err.message || 'Failed to process delay', 'error');
    }
  };

  // ----------------- HOLIDAY CRUD -----------------
  const handleOpenHolidayModal = (h = null) => {
    if (h) {
      setEditingHoliday(h);
      setHolidayForm({
        holidayName: h.holidayName || '',
        holidayDate: h.holidayDate || '',
        description: h.description || '',
        busServiceAvailable: !!h.busServiceAvailable,
        specialTimings: h.specialTimings || ''
      });
    } else {
      setEditingHoliday(null);
      const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
      setHolidayForm({
        holidayName: '',
        holidayDate: tomorrow,
        description: '',
        busServiceAvailable: false,
        specialTimings: ''
      });
    }
    setHolidayModalOpen(true);
  };

  const handleSaveHoliday = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        id: editingHoliday ? editingHoliday.id : null,
        name: holidayForm.holidayName,
        holidayName: holidayForm.holidayName,
        holidayDate: holidayForm.holidayDate,
        description: holidayForm.description,
        busServiceAvailable: holidayForm.busServiceAvailable,
        specialBusTimings: holidayForm.specialTimings,
        specialTimings: holidayForm.specialTimings
      };
      await apiService.admin.saveHoliday(payload);
      showToast(`Holiday configured successfully!`);
      setHolidayModalOpen(false);
      loadAllData();
    } catch (err) {
      showToast(err.message || 'Failed to save holiday', 'error');
    }
  };

  const handleDeleteHoliday = async (id, name) => {
    if (!window.confirm(`Delete holiday ${name}?`)) return;
    try {
      await apiService.admin.deleteHoliday(id);
      showToast(`Holiday removed`);
      loadAllData();
    } catch (err) {
      showToast(err.message || 'Failed to delete holiday', 'error');
    }
  };

  // ----------------- EVENT CRUD -----------------
  const handleOpenEventModal = (ev = null) => {
    if (ev) {
      setEditingEvent(ev);
      setEventForm({
        eventName: ev.eventName || '',
        eventDate: ev.eventDate || '',
        description: ev.description || '',
        serviceStatus: ev.serviceStatus || 'SPECIAL_SCHEDULE',
        specialDepartureTime: ev.specialDepartureTime || '17:30',
        specialArrivalTime: ev.specialArrivalTime || '08:45',
        operatingRoutes: ev.operatingRoutes || '',
        operatingBuses: ev.operatingBuses || ''
      });
    } else {
      setEditingEvent(null);
      const today = new Date().toISOString().split('T')[0];
      setEventForm({
        eventName: '',
        eventDate: today,
        description: '',
        serviceStatus: 'SPECIAL_SCHEDULE',
        specialDepartureTime: '17:30',
        specialArrivalTime: '08:45',
        operatingRoutes: 'All Designated Routes',
        operatingBuses: 'Bus #101, Bus #102'
      });
    }
    setEventModalOpen(true);
  };

  const handleSaveEvent = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        id: editingEvent ? editingEvent.id : null,
        eventName: eventForm.eventName,
        eventDate: eventForm.eventDate,
        description: eventForm.description,
        busServiceStatus: eventForm.serviceStatus,
        serviceStatus: eventForm.serviceStatus,
        specialDepartureTime: eventForm.specialDepartureTime,
        specialArrivalTime: eventForm.specialArrivalTime,
        operatingRoutes: eventForm.operatingRoutes,
        operatingBuses: eventForm.operatingBuses
      };
      await apiService.admin.saveEvent(payload);
      showToast(`College Event saved & schedule updated!`);
      setEventModalOpen(false);
      loadAllData();
    } catch (err) {
      showToast(err.message || 'Failed to save event', 'error');
    }
  };

  const handleDeleteEvent = async (id, name) => {
    if (!window.confirm(`Cancel college event: ${name}?`)) return;
    try {
      await apiService.admin.deleteEvent(id);
      showToast(`Event cancelled`);
      loadAllData();
    } catch (err) {
      showToast(err.message || 'Failed to delete event', 'error');
    }
  };

  // ----------------- ANNOUNCEMENT CRUD -----------------
  const handleOpenAnnouncementModal = () => {
    setAnnouncementForm({
      title: '',
      message: '',
      category: 'GENERAL_ANNOUNCEMENT',
      targetRoute: '',
      targetBusId: '',
      targetAudience: 'ALL_STUDENTS',
      isUrgent: false,
      scheduledFor: ''
    });
    setAnnouncementModalOpen(true);
  };

  const handleCreateAnnouncement = async (e) => {
    e.preventDefault();
    try {
      const isSpecificBus = announcementForm.targetAudience === 'SPECIFIC_BUS';
      const isRoute = announcementForm.targetAudience === 'ROUTE_STUDENTS';
      const selectedBus = isSpecificBus && announcementForm.targetBusId
        ? buses.find((b) => String(b.id) === String(announcementForm.targetBusId))
        : null;

      const payload = {
        title: announcementForm.title,
        message: announcementForm.message,
        category: announcementForm.category,
        targetType: isSpecificBus ? 'SPECIFIC_BUS' : isRoute ? 'ROUTE_STUDENTS' : 'ALL',
        targetBusId: isSpecificBus && announcementForm.targetBusId ? Number(announcementForm.targetBusId) : null,
        affectedRoute: isRoute 
          ? announcementForm.targetRoute 
          : selectedBus ? selectedBus.routeName : null,
        urgent: !!announcementForm.isUrgent,
        isUrgent: !!announcementForm.isUrgent
      };
      await apiService.admin.createAnnouncement(payload);
      showToast(`Announcement published to student dashboards!`);
      setAnnouncementModalOpen(false);
      loadAllData();
    } catch (err) {
      showToast(err.message || 'Failed to publish announcement', 'error');
    }
  };

  const handleDeleteAnnouncement = async (id) => {
    if (!window.confirm('Delete this announcement?')) return;
    try {
      await apiService.admin.deleteAnnouncement(id);
      showToast('Announcement removed');
      loadAllData();
    } catch (err) {
      showToast(err.message || 'Failed to delete', 'error');
    }
  };

  // ----------------- SCHEDULE CRUD -----------------
  const handleOpenScheduleModal = (sch = null) => {
    if (sch) {
      setEditingSchedule(sch);
      setScheduleForm({
        busId: sch.busId ? String(sch.busId) : '',
        routeName: sch.routeName || '',
        departureTime: sch.departureTime || '08:00',
        arrivalTime: sch.arrivalTime || '09:00',
        stops: sch.stops || '',
        scheduleType: sch.scheduleType || 'REGULAR',
        applicableDate: sch.applicableDate || '',
        notes: sch.notes || ''
      });
    } else {
      setEditingSchedule(null);
      setScheduleForm({
        busId: buses.length > 0 ? String(buses[0].id) : '',
        routeName: 'ECIL -> Kushaiguda -> Anurag University',
        departureTime: '08:00',
        arrivalTime: '09:00',
        stops: 'ECIL, Kushaiguda, Cherlapally, Rampally, Ghatkesar, Anurag University',
        scheduleType: 'REGULAR',
        applicableDate: '',
        notes: ''
      });
    }
    setScheduleModalOpen(true);
  };

  const handleSaveSchedule = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        id: editingSchedule ? editingSchedule.id : null,
        busId: scheduleForm.busId ? Number(scheduleForm.busId) : null,
        routeName: scheduleForm.routeName,
        departureTime: scheduleForm.departureTime,
        arrivalTime: scheduleForm.arrivalTime,
        returnDepartureTime: '04:30 PM',
        stopsList: scheduleForm.stops,
        stops: scheduleForm.stops,
        scheduleType: scheduleForm.scheduleType,
        applicableDate: scheduleForm.applicableDate || null,
        remarks: scheduleForm.notes,
        notes: scheduleForm.notes
      };
      await apiService.admin.saveSchedule(payload);
      showToast(`Bus schedule saved successfully!`);
      setScheduleModalOpen(false);
      loadAllData();
    } catch (err) {
      showToast(err.message || 'Failed to save schedule', 'error');
    }
  };

  const handleDeleteSchedule = async (id) => {
    if (!window.confirm('Delete this schedule entry?')) return;
    try {
      await apiService.admin.deleteSchedule(id);
      showToast('Schedule entry deleted');
      loadAllData();
    } catch (err) {
      showToast(err.message || 'Failed to delete schedule', 'error');
    }
  };

  // Quick route broadcast helper from Student page
  const handleQuickRouteBroadcast = (student) => {
    const routeName = typeof student === 'string' ? student : (student.assignedRoute || 'Assigned Route');
    const busId = typeof student === 'object' && student.selectedBusId ? String(student.selectedBusId) : '';
    setAnnouncementForm({
      title: `Notice for ${busId ? `Bus #${(buses.find(b => String(b.id) === String(busId)) || {}).busNumber || busId}` : routeName}`,
      message: `Important transit update for students traveling on ${busId ? `Bus #${(buses.find(b => String(b.id) === String(busId)) || {}).busNumber || busId} (${routeName})` : `route: ${routeName}`}.`,
      category: 'BUS_DELAY',
      targetRoute: routeName,
      targetBusId: busId,
      targetAudience: busId ? 'SPECIFIC_BUS' : 'ROUTE_STUDENTS',
      isUrgent: false,
      scheduledFor: ''
    });
    setAnnouncementModalOpen(true);
  };

  // Helper filters
  const filteredBuses = buses.filter((b) => {
    const matchesSearch =
      (b.busNumber && b.busNumber.toLowerCase().includes(busSearch.toLowerCase())) ||
      (b.registrationNumber && b.registrationNumber.toLowerCase().includes(busSearch.toLowerCase())) ||
      (b.routeName && b.routeName.toLowerCase().includes(busSearch.toLowerCase())) ||
      (b.driverName && b.driverName.toLowerCase().includes(busSearch.toLowerCase()));
    const matchesStatus = busStatusFilter === 'ALL' || b.status === busStatusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredStudents = students.filter((s) => {
    const matchesSearch =
      (s.name && s.name.toLowerCase().includes(studentSearch.toLowerCase())) ||
      (s.rollNumber && s.rollNumber.toLowerCase().includes(studentSearch.toLowerCase())) ||
      (s.username && s.username.toLowerCase().includes(studentSearch.toLowerCase()));
    const matchesRoute =
      studentRouteFilter === 'ALL' ||
      s.assignedRoute === studentRouteFilter ||
      (s.selectedBusNumber && String(s.selectedBusNumber) === studentRouteFilter);
    return matchesSearch && matchesRoute;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'ACTIVE':
        return <span className="admin-badge badge-active">🟢 Active</span>;
      case 'DELAYED':
        return <span className="admin-badge badge-delayed">⚠️ Delayed</span>;
      case 'UNDER_MAINTENANCE':
        return <span className="admin-badge badge-maintenance">🛠️ Maintenance</span>;
      case 'NOT_AVAILABLE':
      case 'CANCELLED':
        return <span className="admin-badge badge-inactive">🛑 Not Available</span>;
      default:
        return <span className="admin-badge">{status || 'Unknown'}</span>;
    }
  };

  // Selected Map bus details for Live Tracking tab
  const activeMapBus = buses.find((b) => String(b.id) === String(selectedMapBusId)) || buses[0];
  const activeMapRoute = activeMapBus
    ? getRouteForBus(activeMapBus.id, activeMapBus.busNumber)
    : BUS_ROUTES['102'];
  const activeMapLoc = activeMapBus ? liveLocations[activeMapBus.id] : null;

  return (
    <div className="admin-layout">
      {/* SIDEBAR */}
      <aside className="admin-sidebar">
        <div className="admin-sidebar-brand">
          <div className="brand-logo">🚌</div>
          <div className="brand-text">
            <h2>AU Bus Tracker</h2>
            <span>Admin Control Panel</span>
          </div>
        </div>

        <nav className="admin-nav">
          <button
            className={`admin-nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <span className="nav-icon">📊</span>
            <span>Dashboard</span>
          </button>
          <button
            className={`admin-nav-item ${activeTab === 'buses' ? 'active' : ''}`}
            onClick={() => setActiveTab('buses')}
          >
            <span className="nav-icon">🚌</span>
            <span>Manage Buses</span>
            <span className="nav-pill">{buses.length}</span>
          </button>
          <button
            className={`admin-nav-item ${activeTab === 'drivers' ? 'active' : ''}`}
            onClick={() => setActiveTab('drivers')}
          >
            <span className="nav-icon">🧑‍✈️</span>
            <span>Manage Drivers</span>
            <span className="nav-pill">{drivers.length}</span>
          </button>
          <button
            className={`admin-nav-item ${activeTab === 'students' ? 'active' : ''}`}
            onClick={() => setActiveTab('students')}
          >
            <span className="nav-icon">🎓</span>
            <span>Manage Students</span>
            <span className="nav-pill">{students.length}</span>
          </button>
          <button
            className={`admin-nav-item ${activeTab === 'tracking' ? 'active' : ''}`}
            onClick={() => setActiveTab('tracking')}
          >
            <span className="nav-icon">🗺️</span>
            <span>Live Bus Tracking</span>
          </button>
          <button
            className={`admin-nav-item ${activeTab === 'delays' ? 'active' : ''}`}
            onClick={() => setActiveTab('delays')}
          >
            <span className="nav-icon">⚠️</span>
            <span>Delay Reports</span>
            {delayReports.filter((d) => d.adminActionStatus === 'PENDING').length > 0 && (
              <span className="nav-pill pill-alert">
                {delayReports.filter((d) => d.adminActionStatus === 'PENDING').length}
              </span>
            )}
          </button>
          <button
            className={`admin-nav-item ${activeTab === 'announcements' ? 'active' : ''}`}
            onClick={() => setActiveTab('announcements')}
          >
            <span className="nav-icon">📢</span>
            <span>Announcements</span>
          </button>
          <button
            className={`admin-nav-item ${activeTab === 'holidays-events' ? 'active' : ''}`}
            onClick={() => setActiveTab('holidays-events')}
          >
            <span className="nav-icon">🎉</span>
            <span>Holiday & Events</span>
          </button>
          <button
            className={`admin-nav-item ${activeTab === 'schedules' ? 'active' : ''}`}
            onClick={() => setActiveTab('schedules')}
          >
            <span className="nav-icon">⏱️</span>
            <span>Bus Schedules</span>
          </button>
        </nav>

        <div className="admin-sidebar-footer">
          <div className="admin-user-info">
            <span className="admin-avatar">🛡️</span>
            <div>
              <div className="admin-name">{user.name || 'System Admin'}</div>
              <div className="admin-role">Administrator</div>
            </div>
          </div>
          <button onClick={onLogout} className="admin-logout-btn" title="Logout">
            🚪 Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <div className="admin-main">
        {/* TOP BAR */}
        <header className="admin-topbar">
          <div className="topbar-title">
            <h1>
              {activeTab === 'dashboard' && 'Admin Overview Dashboard'}
              {activeTab === 'buses' && 'Bus Fleet Management'}
              {activeTab === 'drivers' && 'Driver Staff Management'}
              {activeTab === 'students' && 'Registered Students Directory'}
              {activeTab === 'tracking' && 'Real-Time Fleet GPS Tracking'}
              {activeTab === 'delays' && 'Driver Delay Reports & Broadcast'}
              {activeTab === 'announcements' && 'Student Announcements & Notices'}
              {activeTab === 'holidays-events' && 'Holiday & College Events Calendar'}
              {activeTab === 'schedules' && 'Master Bus Timetables & Schedules'}
            </h1>
            <p>Anurag University Transport Management System</p>
          </div>

          <div className="topbar-actions">
            <div className={`service-status-chip status-${summary.todayServiceStatus.toLowerCase()}`}>
              <span className="dot"></span>
              Today's Bus Service: <strong>{summary.todayServiceStatus.replace('_', ' ')}</strong>
            </div>
            <button onClick={loadAllData} className="btn-refresh" disabled={loading}>
              <span className={loading ? 'spin-icon' : ''}>🔄</span> Refresh
            </button>
          </div>
        </header>

        {feedback.message && (
          <div className={`admin-alert alert-${feedback.type}`}>
            {feedback.type === 'error' ? '❌ ' : '✅ '}
            {feedback.message}
          </div>
        )}

        <div className="admin-page-body">
          {/* ================= TAB 1: DASHBOARD OVERVIEW ================= */}
          {activeTab === 'dashboard' && (
            <div className="dashboard-view">
              {/* 6 SUMMARY METRIC CARDS */}
              <div className="admin-metrics-grid">
                <div className="metric-card metric-buses">
                  <div className="metric-icon">🚌</div>
                  <div className="metric-data">
                    <span className="metric-label">Total Buses</span>
                    <h2 className="metric-value">{summary.totalBuses}</h2>
                  </div>
                  <div className="metric-foot">Fleet in database</div>
                </div>

                <div className="metric-card metric-active">
                  <div className="metric-icon">🟢</div>
                  <div className="metric-data">
                    <span className="metric-label">Active Buses</span>
                    <h2 className="metric-value">
                      {Object.values(liveLocations).filter((l) => l && l.active).length}
                    </h2>
                  </div>
                  <div className="metric-foot">Currently running on road</div>
                </div>

                <div className="metric-card metric-drivers">
                  <div className="metric-icon">🧑‍✈️</div>
                  <div className="metric-data">
                    <span className="metric-label">Available Drivers</span>
                    <h2 className="metric-value">{summary.availableDrivers}</h2>
                  </div>
                  <div className="metric-foot">Registered staff</div>
                </div>

                <div className="metric-card metric-delayed">
                  <div className="metric-icon">⚠️</div>
                  <div className="metric-data">
                    <span className="metric-label">Currently Delayed</span>
                    <h2 className="metric-value">{summary.delayedBuses}</h2>
                  </div>
                  <div className="metric-foot">Reported traffic / repairs</div>
                </div>

                <div className="metric-card metric-students">
                  <div className="metric-icon">🎓</div>
                  <div className="metric-data">
                    <span className="metric-label">Registered Students</span>
                    <h2 className="metric-value">{summary.totalStudents}</h2>
                  </div>
                  <div className="metric-foot">Using bus services</div>
                </div>

                <div className="metric-card metric-status">
                  <div className="metric-icon">📅</div>
                  <div className="metric-data">
                    <span className="metric-label">Today's Service</span>
                    <h2 className="metric-value status-text">
                      {summary.todayServiceStatus.replace('_', ' ')}
                    </h2>
                  </div>
                  <div className="metric-foot">Calendar synced</div>
                </div>
              </div>

              {/* QUICK ACTIONS & PENDING DELAY REPORTS */}
              <div className="dashboard-panels-grid">
                <div className="admin-card">
                  <div className="card-header-row">
                    <h3>⚠️ Recent Delay Reports from Drivers</h3>
                    <button onClick={() => setActiveTab('delays')} className="link-action">
                      View All
                    </button>
                  </div>
                  {delayReports.length === 0 ? (
                    <div className="empty-state">No delays reported. All buses running smoothly!</div>
                  ) : (
                    <div className="compact-delays-list">
                      {delayReports.slice(0, 4).map((d) => (
                        <div key={d.id} className="delay-item-compact">
                          <div className="delay-head">
                            <strong>{d.busNumber ? `Bus ${d.busNumber}` : (d.busId ? `Bus ${d.busId}` : 'Bus 102')}</strong>
                            <span className="delay-badge">+{d.expectedDelayDuration}</span>
                            <span className="delay-time">
                              {new Date(d.reportedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <div className="delay-reason">
                            <em>"{d.reason}"</em>
                          </div>
                          <div className="delay-actions">
                            <span className="delay-status">Status: {d.adminActionStatus}</span>
                            {d.adminActionStatus === 'PENDING' && (
                              <button
                                onClick={() => handleOpenDelayAction(d)}
                                className="btn-table-action btn-delay-act"
                              >
                                Review & Broadcast
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="admin-card">
                  <div className="card-header-row">
                    <h3>📢 Quick Operations & Broadcast</h3>
                  </div>
                  <div className="quick-actions-list">
                    <button onClick={() => handleOpenAnnouncementModal()} className="quick-btn">
                      <span className="btn-ico">📢</span>
                      <div>
                        <strong>Publish New Announcement</strong>
                        <small>Send instant update to all or specific bus students</small>
                      </div>
                    </button>
                    <button onClick={() => handleOpenBusModal()} className="quick-btn">
                      <span className="btn-ico">🚌</span>
                      <div>
                        <strong>Add New Bus to Fleet</strong>
                        <small>Configure registration, driver & route</small>
                      </div>
                    </button>
                    <button onClick={() => handleOpenHolidayModal()} className="quick-btn">
                      <span className="btn-ico">🎉</span>
                      <div>
                        <strong>Schedule Holiday / College Event</strong>
                        <small>Automate student bus suspension / special timings</small>
                      </div>
                    </button>
                    <button onClick={() => setActiveTab('tracking')} className="quick-btn">
                      <span className="btn-ico">🗺️</span>
                      <div>
                        <strong>View Live Fleet GPS Map</strong>
                        <small>Inspect active bus positions & driver transmissions</small>
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 2: MANAGE BUSES ================= */}
          {activeTab === 'buses' && (
            <div className="admin-card">
              <div className="table-controls">
                <div className="search-group">
                  <input
                    type="text"
                    placeholder="Search by Bus #, Reg #, Route, Driver..."
                    value={busSearch}
                    onChange={(e) => setBusSearch(e.target.value)}
                  />
                  <select
                    value={busStatusFilter}
                    onChange={(e) => setBusStatusFilter(e.target.value)}
                  >
                    <option value="ALL">All Statuses</option>
                    <option value="ACTIVE">Active</option>
                    <option value="DELAYED">Delayed</option>
                    <option value="UNDER_MAINTENANCE">Under Maintenance</option>
                    <option value="NOT_AVAILABLE">Not Available</option>
                  </select>
                </div>
                <button onClick={() => handleOpenBusModal()} className="btn-primary-admin">
                  ➕ Add New Bus
                </button>
              </div>

              <div className="table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Bus #</th>
                      <th>Registration #</th>
                      <th>Route Name</th>
                      <th>Assigned Driver</th>
                      <th>Capacity</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBuses.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="table-empty">
                          No buses matching your search criteria.
                        </td>
                      </tr>
                    ) : (
                      filteredBuses.map((bus) => (
                        <tr key={bus.id}>
                          <td>
                            <strong>Bus #{bus.busNumber}</strong>
                          </td>
                          <td><code>{bus.registrationNumber || 'TS-08-AU-0000'}</code></td>
                          <td>{bus.routeName || 'General Route'}</td>
                          <td>
                            {bus.driverName ? (
                              <span className="driver-assigned">🧑‍✈️ {bus.driverName}</span>
                            ) : (
                              <span className="driver-unassigned">⚠️ Unassigned</span>
                            )}
                          </td>
                          <td>{bus.seatingCapacity || 45} seats</td>
                          <td>
                            {liveLocations[bus.id] && liveLocations[bus.id].active ? (
                              <span className="admin-badge badge-active" style={{ background: '#dcfce7', color: '#15803d', border: '1px solid #86efac', padding: '3px 10px', borderRadius: '9999px', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                                <span className="dot pulse" style={{ width: '7px', height: '7px', background: '#16a34a', borderRadius: '50%', display: 'inline-block' }}></span>
                                Live Active
                              </span>
                            ) : (
                              <span className="admin-badge badge-inactive" style={{ background: '#f1f5f9', color: '#64748b', border: '1px solid #cbd5e1', padding: '3px 10px', borderRadius: '9999px', fontWeight: 600 }}>
                                ⚪ Inactive
                              </span>
                            )}
                          </td>
                          <td>
                            <div className="action-btn-group">
                              <button
                                onClick={() => handleOpenBusModal(bus)}
                                className="btn-table-action"
                                title="Edit bus"
                              >
                                ✏️ Edit
                              </button>
                              <button
                                onClick={() => handleDeleteBus(bus.id, bus.busNumber)}
                                className="btn-table-action btn-danger-action"
                                title="Delete bus"
                              >
                                🗑️
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ================= TAB 3: MANAGE DRIVERS ================= */}
          {activeTab === 'drivers' && (
            <div className="admin-card">
              <div className="table-controls">
                <div className="search-group">
                  <span style={{ fontSize: '0.95rem', color: '#4b5563', alignSelf: 'center' }}>
                    Total Drivers: <strong>{drivers.length}</strong>
                  </span>
                </div>
                <button onClick={() => handleOpenDriverModal()} className="btn-primary-admin">
                  ➕ Add New Driver
                </button>
              </div>

              <div className="table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Driver Name</th>
                      <th>Username</th>
                      <th>Phone Number</th>
                      <th>Assigned Bus</th>
                      <th>Assigned Route</th>
                      <th>Delay Messages Sent</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {drivers.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="table-empty">
                          No drivers registered yet.
                        </td>
                      </tr>
                    ) : (
                      drivers.map((d) => (
                        <tr key={d.id}>
                          <td>
                            <strong>🧑‍✈️ {d.name}</strong>
                          </td>
                          <td><code>{d.username}</code></td>
                          <td>{d.phoneNumber || '9876543210'}</td>
                          <td>
                            {d.assignedBusNumber ? (
                              <span className="badge-assigned">Bus {d.assignedBusNumber}</span>
                            ) : (
                              <span className="badge-unassigned">No Bus Assigned</span>
                            )}
                          </td>
                          <td>{d.assignedRoute || 'ECIL - Kushaiguda - AU'}</td>
                          <td>
                            <span className="pill-counter">
                              {d.delayReportsCount || 0} reports
                            </span>
                          </td>
                          <td>
                            <div className="action-btn-group">
                              <button
                                onClick={() => handleOpenDriverModal(d)}
                                className="btn-table-action"
                              >
                                ✏️ Edit
                              </button>
                              <button
                                onClick={() => handleDeleteDriver(d.id, d.name)}
                                className="btn-table-action btn-danger-action"
                              >
                                🗑️
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ================= TAB 4: MANAGE STUDENTS ================= */}
          {activeTab === 'students' && (
            <div className="admin-card">
              <div className="table-controls">
                <div className="search-group">
                  <input
                    type="text"
                    placeholder="Search by Name, Roll #, Username..."
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                  />
                  <select
                    value={studentRouteFilter}
                    onChange={(e) => setStudentRouteFilter(e.target.value)}
                  >
                    <option value="ALL">All Routes / Buses</option>
                    <option value="101">Bus #101</option>
                    <option value="102">Bus #102</option>
                    <option value="103">Bus #103</option>
                  </select>
                </div>
                <button onClick={() => handleOpenStudentModal()} className="btn-primary-admin">
                  ➕ Add New Student
                </button>
              </div>

              <div className="table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Student Name</th>
                      <th>Roll Number</th>
                      <th>Username</th>
                      <th>Registered Bus</th>
                      <th>Designated Route</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStudents.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="table-empty">
                          No students matching your search.
                        </td>
                      </tr>
                    ) : (
                      filteredStudents.map((st) => (
                        <tr key={st.id}>
                          <td>
                            <strong>🎓 {st.name}</strong>
                          </td>
                          <td>
                            <code>{st.rollNumber || '21AU1A0501'}</code>
                          </td>
                          <td>{st.username}</td>
                          <td>
                            {st.selectedBusNumber ? (
                              <span className="badge-assigned">Bus #{st.selectedBusNumber}</span>
                            ) : (
                              <span className="badge-unassigned">Not Assigned</span>
                            )}
                          </td>
                          <td>{st.assignedRoute || 'ECIL -> AU'}</td>
                          <td>
                            <div className="action-btn-group">
                              <button
                                onClick={() => handleOpenStudentModal(st)}
                                className="btn-table-action"
                              >
                                ✏️ Edit
                              </button>
                              <button
                                onClick={() =>
                                  handleQuickRouteBroadcast(st)
                                }
                                className="btn-table-action"
                                title="Broadcast notice to this student's bus or route"
                              >
                                📢 Notify Bus / Route
                              </button>
                              <button
                                onClick={() => handleDeleteStudent(st.id, st.name)}
                                className="btn-table-action btn-danger-action"
                              >
                                🗑️
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ================= TAB 5: LIVE BUS TRACKING ================= */}
          {activeTab === 'tracking' && (
            <div className="admin-card tracking-card">
              <div className="tracking-top-controls">
                <div className="form-group inline-flex">
                  <label>Select Bus to Inspect:</label>
                  <select
                    value={selectedMapBusId || (buses[0] ? buses[0].id : '')}
                    onChange={(e) => setSelectedMapBusId(e.target.value)}
                  >
                    {buses.map((b) => {
                      const isLive = liveLocations[b.id] && liveLocations[b.id].active;
                      return (
                        <option key={b.id} value={b.id}>
                          Bus #{b.busNumber} — {b.routeName || 'College Route'} ({isLive ? 'ACTIVE' : 'INACTIVE'})
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div className="tracking-status-indicator">
                  {activeMapLoc && activeMapLoc.active ? (
                    <span className="indicator-live">
                      <span className="dot pulse"></span> Live GPS Streaming from Driver
                    </span>
                  ) : (
                    <span className="indicator-none">
                      ⚪ Driver GPS Offline / Inactive
                    </span>
                  )}
                </div>
              </div>

              {activeMapBus && (
                <div className="bus-detail-strip">
                  <div className="detail-item">
                    <span className="label">Bus Number</span>
                    <strong>#{activeMapBus.busNumber}</strong>
                  </div>
                  <div className="detail-item">
                    <span className="label">Registration</span>
                    <strong>{activeMapBus.registrationNumber || 'TS-08-AU-1020'}</strong>
                  </div>
                  <div className="detail-item">
                    <span className="label">Assigned Driver</span>
                    <strong>{activeMapBus.driverName || 'Driver'}</strong>
                  </div>
                  <div className="detail-item">
                    <span className="label">Current Status</span>
                    <strong>
                      {activeMapLoc && activeMapLoc.active ? (
                        <span className="badge badge-success" style={{ color: '#16a34a', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                          <span className="dot pulse" style={{ width: '8px', height: '8px', background: '#16a34a', borderRadius: '50%' }}></span> Active
                        </span>
                      ) : (
                        <span className="badge badge-secondary" style={{ color: '#64748b' }}>
                          ⚪ Inactive
                        </span>
                      )}
                    </strong>
                  </div>
                  <div className="detail-item">
                    <span className="label">Last Location Received</span>
                    <strong>
                      {activeMapLoc && activeMapLoc.active && activeMapLoc.timestamp
                        ? new Date(activeMapLoc.timestamp).toLocaleTimeString()
                        : 'No Active Stream'}
                    </strong>
                  </div>
                </div>
              )}

              <div className="admin-map-container">
                <MapContainer
                  center={[17.445, 78.61]}
                  zoom={12}
                  style={{ height: '520px', width: '100%', borderRadius: '8px' }}
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />

                  {/* Route Polyline */}
                  {activeMapRoute && activeMapRoute.stops && (
                    <Polyline
                      positions={activeMapRoute.stops.map((s) => [s.lat, s.lng])}
                      color="#2563eb"
                      weight={5}
                      dashArray="8, 8"
                    />
                  )}

                  {/* 6 Designated Route Stops */}
                  {activeMapRoute &&
                    activeMapRoute.stops.map((s, idx) => (
                      <Marker
                        key={s.id}
                        position={[s.lat, s.lng]}
                        icon={createStopPin(idx + 1, idx === activeMapRoute.stops.length - 1)}
                      >
                        <Popup>
                          <strong>
                            Stop #{idx + 1}: {s.name}
                          </strong>
                          <br />
                          {s.landmark}
                        </Popup>
                      </Marker>
                    ))}

                  {/* Active Bus Live Pin - ONLY when driver is actively streaming */}
                  {activeMapLoc && activeMapLoc.active && (
                    <Marker
                      position={[activeMapLoc.lat, activeMapLoc.lng]}
                      icon={createBusPin(activeMapBus.busNumber, 'Active')}
                    >
                      <Popup>
                        <strong>Bus #{activeMapBus.busNumber}</strong>
                        <br />
                        Driver: {activeMapBus.driverName || 'Staff'}
                        <br />
                        Status: {activeMapBus.status}
                        <br />
                        Lat: {activeMapLoc.lat.toFixed(5)}, Lng: {activeMapLoc.lng.toFixed(5)}
                      </Popup>
                    </Marker>
                  )}
                </MapContainer>
              </div>
            </div>
          )}

          {/* ================= TAB 6: DELAY REPORTS ================= */}
          {activeTab === 'delays' && (
            <div className="admin-card">
              <div className="card-header-row">
                <div>
                  <h3>⚠️ Driver Delay Reports Management</h3>
                  <p className="subtitle">
                    Drivers submit delays from the road. Admin reviews, confirms revised arrival time, updates bus status, and broadcasts directly to affected students.
                  </p>
                </div>
              </div>

              <div className="table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Reported At</th>
                      <th>Bus Number</th>
                      <th>Route Affected</th>
                      <th>Driver Reason</th>
                      <th>Duration</th>
                      <th>Driver ETA</th>
                      <th>Admin Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {delayReports.length === 0 ? (
                      <tr>
                        <td colSpan="8" className="table-empty">
                          No delay reports submitted by drivers.
                        </td>
                      </tr>
                    ) : (
                      delayReports.map((d) => (
                        <tr key={d.id}>
                          <td>{new Date(d.reportedAt).toLocaleString()}</td>
                          <td>
                            <strong>{d.busNumber ? `Bus ${d.busNumber}` : (d.busId ? `Bus ${d.busId}` : 'Bus 102')}</strong>
                          </td>
                          <td>{d.routeName || 'College Route'}</td>
                          <td>
                            <strong>{d.reason}</strong>
                            {d.additionalMessage && (
                              <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>
                                Note: {d.additionalMessage}
                              </div>
                            )}
                          </td>
                          <td>
                            <span className="badge-delayed">{d.expectedDelayDuration}</span>
                          </td>
                          <td>{d.estimatedArrivalTime || '--'}</td>
                          <td>
                            <span
                              className={`pill-status ${
                                d.adminActionStatus === 'ACTION_TAKEN'
                                  ? 'pill-success'
                                  : 'pill-pending'
                              }`}
                            >
                              {d.adminActionStatus}
                            </span>
                          </td>
                          <td>
                            <button
                              onClick={() => handleOpenDelayAction(d)}
                              className="btn-table-action btn-delay-act"
                            >
                              {d.adminActionStatus === 'ACTION_TAKEN'
                                ? '🔁 Re-broadcast'
                                : '⚠️ Review & Broadcast'}
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ================= TAB 7: ANNOUNCEMENTS ================= */}
          {activeTab === 'announcements' && (
            <div className="admin-card">
              <div className="table-controls">
                <div>
                  <h3>📢 Broadcast Announcements & Notices</h3>
                  <p className="subtitle">
                    Send urgent transit alerts, holiday schedules, and delays to students.
                  </p>
                </div>
                <button
                  onClick={() => handleOpenAnnouncementModal()}
                  className="btn-primary-admin"
                >
                  ➕ Compose Announcement
                </button>
              </div>

              <div className="table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Title & Message</th>
                      <th>Category</th>
                      <th>Target Audience</th>
                      <th>Urgency</th>
                      <th>Created At</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {announcements.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="table-empty">
                          No announcements published.
                        </td>
                      </tr>
                    ) : (
                      announcements.map((ann) => (
                        <tr key={ann.id}>
                          <td style={{ maxWidth: '350px' }}>
                            <strong>{ann.title}</strong>
                            <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: '#4b5563' }}>
                              {ann.message}
                            </p>
                          </td>
                          <td>
                            <span className="badge-category">
                              {ann.category ? ann.category.replace('_', ' ') : 'GENERAL'}
                            </span>
                          </td>
                          <td>
                            {ann.targetBusId
                              ? `Bus #${(buses.find((b) => b.id === ann.targetBusId) || {}).busNumber || ann.targetBusId}`
                              : ann.targetType === 'SPECIFIC_BUS' || ann.targetAudience === 'SPECIFIC_BUS'
                              ? `Bus #${ann.targetBusNumber || ann.targetBusId}`
                              : ann.targetType === 'ROUTE_STUDENTS' || ann.targetAudience === 'ROUTE_STUDENTS' || ann.affectedRoute
                              ? `Route: ${ann.affectedRoute || ann.targetRoute || 'Designated Route'}`
                              : 'All Students'}
                          </td>
                          <td>
                            {ann.isUrgent || ann.urgent ? (
                              <span className="badge-urgent">🔥 Urgent</span>
                            ) : (
                              <span className="badge-normal">Normal</span>
                            )}
                          </td>
                          <td>
                            {(() => {
                              const d = ann.publishedAt || ann.createdAt;
                              if (!d) return new Date().toLocaleDateString();
                              const parsed = new Date(d);
                              return isNaN(parsed.getTime()) ? new Date().toLocaleDateString() : parsed.toLocaleDateString();
                            })()}
                          </td>
                          <td>
                            <button
                              onClick={() => handleDeleteAnnouncement(ann.id)}
                              className="btn-table-action btn-danger-action"
                            >
                              🗑️ Delete
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ================= TAB 8: HOLIDAY & EVENTS ================= */}
          {activeTab === 'holidays-events' && (
            <div className="holidays-events-view">
              {/* Holidays Section */}
              <div className="admin-card">
                <div className="table-controls">
                  <div>
                    <h3>🏖️ College Holidays Calendar</h3>
                    <p className="subtitle">
                      Configure public & university holidays. Mark whether bus services are suspended or running on special timings.
                    </p>
                  </div>
                  <button onClick={() => handleOpenHolidayModal()} className="btn-primary-admin">
                    ➕ Add Holiday
                  </button>
                </div>

                <div className="table-wrapper">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Holiday Name</th>
                        <th>Description</th>
                        <th>Bus Service Availability</th>
                        <th>Special Timings</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {holidays.length === 0 ? (
                        <tr>
                          <td colSpan="6" className="table-empty">
                            No holidays configured yet.
                          </td>
                        </tr>
                      ) : (
                        holidays.map((h) => (
                          <tr key={h.id}>
                            <td>
                              <strong>{h.holidayDate}</strong>
                            </td>
                            <td>{h.holidayName}</td>
                            <td>{h.description || '--'}</td>
                            <td>
                              {h.busServiceAvailable ? (
                                <span className="badge-active">🚌 Buses Running</span>
                              ) : (
                                <span className="badge-inactive">🛑 Services Suspended</span>
                              )}
                            </td>
                            <td>{h.specialTimings || (h.busServiceAvailable ? 'Regular' : 'No Service')}</td>
                            <td>
                              <div className="action-btn-group">
                                <button
                                  onClick={() => handleOpenHolidayModal(h)}
                                  className="btn-table-action"
                                >
                                  ✏️ Edit
                                </button>
                                <button
                                  onClick={() => handleDeleteHoliday(h.id, h.holidayName)}
                                  className="btn-table-action btn-danger-action"
                                >
                                  🗑️
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* College Events Section */}
              <div className="admin-card" style={{ marginTop: '1.5rem' }}>
                <div className="table-controls">
                  <div>
                    <h3>🎉 College Events & Special Schedules</h3>
                    <p className="subtitle">
                      Manage Fests, Workshops & Exams. Overrides regular schedules with special departure/arrival timings.
                    </p>
                  </div>
                  <button onClick={() => handleOpenEventModal()} className="btn-primary-admin">
                    ➕ Add College Event
                  </button>
                </div>

                <div className="table-wrapper">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Event Date</th>
                        <th>Event Name</th>
                        <th>Service Status</th>
                        <th>Special Timings</th>
                        <th>Operating Buses / Routes</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {events.length === 0 ? (
                        <tr>
                          <td colSpan="6" className="table-empty">
                            No college events scheduled.
                          </td>
                        </tr>
                      ) : (
                        events.map((ev) => (
                          <tr key={ev.id}>
                            <td>
                              <strong>{ev.eventDate}</strong>
                            </td>
                            <td>
                              <strong>{ev.eventName}</strong>
                              {ev.description && (
                                <div style={{ fontSize: '0.82rem', color: '#6b7280' }}>
                                  {ev.description}
                                </div>
                              )}
                            </td>
                            <td>
                              <span className="badge-event">
                                {ev.serviceStatus ? ev.serviceStatus.replace('_', ' ') : 'SPECIAL'}
                              </span>
                            </td>
                            <td>
                              Arrival: {ev.specialArrivalTime || '--'}
                              <br />
                              Departure: {ev.specialDepartureTime || '--'}
                            </td>
                            <td>{ev.operatingBuses || ev.operatingRoutes || 'All Routes'}</td>
                            <td>
                              <div className="action-btn-group">
                                <button
                                  onClick={() => handleOpenEventModal(ev)}
                                  className="btn-table-action"
                                >
                                  ✏️ Edit
                                </button>
                                <button
                                  onClick={() => handleDeleteEvent(ev.id, ev.eventName)}
                                  className="btn-table-action btn-danger-action"
                                >
                                  🗑️
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 9: BUS SCHEDULES ================= */}
          {activeTab === 'schedules' && (
            <div className="admin-card">
              <div className="table-controls">
                <div>
                  <h3>⏱️ Bus Timetables & Schedules</h3>
                  <p className="subtitle">
                    Configure regular daily bus schedules and special event overrides. Special schedules automatically take priority!
                  </p>
                </div>
                <button onClick={() => handleOpenScheduleModal()} className="btn-primary-admin">
                  ➕ Add Schedule Entry
                </button>
              </div>

              <div className="table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Schedule Type</th>
                      <th>Bus #</th>
                      <th>Route Name</th>
                      <th>Departure</th>
                      <th>Arrival</th>
                      <th>Stops Covered</th>
                      <th>Applicable Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {schedules.length === 0 ? (
                      <tr>
                        <td colSpan="8" className="table-empty">
                          No schedules defined yet.
                        </td>
                      </tr>
                    ) : (
                      schedules.map((sch) => (
                        <tr key={sch.id}>
                          <td>
                            <span
                              className={`pill-status ${
                                sch.scheduleType === 'SPECIAL_EVENT' ||
                                sch.scheduleType === 'HOLIDAY_SPECIAL'
                                  ? 'pill-special'
                                  : 'pill-regular'
                              }`}
                            >
                              {sch.scheduleType}
                            </span>
                          </td>
                          <td>
                            <strong>Bus #{sch.busNumber || sch.busId}</strong>
                          </td>
                          <td>{sch.routeName}</td>
                          <td>{sch.departureTime}</td>
                          <td>{sch.arrivalTime}</td>
                          <td style={{ maxWidth: '280px', fontSize: '0.85rem' }}>{sch.stops}</td>
                          <td>{sch.applicableDate || 'All Regular Days'}</td>
                          <td>
                            <div className="action-btn-group">
                              <button
                                onClick={() => handleOpenScheduleModal(sch)}
                                className="btn-table-action"
                              >
                                ✏️ Edit
                              </button>
                              <button
                                onClick={() => handleDeleteSchedule(sch.id)}
                                className="btn-table-action btn-danger-action"
                              >
                                🗑️
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ================= MODALS ================= */}

      {/* 1. BUS MODAL */}
      {busModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-box">
            <div className="modal-header">
              <h3>{editingBus ? `Edit Bus #${editingBus.busNumber}` : 'Add New Bus'}</h3>
              <button onClick={() => setBusModalOpen(false)} className="modal-close">
                ✕
              </button>
            </div>
            <form onSubmit={handleSaveBus} className="modal-form">
              <div className="form-row">
                <div className="form-group flex-1">
                  <label>Bus Number *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 103"
                    value={busForm.busNumber}
                    onChange={(e) => setBusForm({ ...busForm, busNumber: e.target.value })}
                  />
                </div>
                <div className="form-group flex-1">
                  <label>Registration Number *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. TS-08-AU-1033"
                    value={busForm.registrationNumber}
                    onChange={(e) =>
                      setBusForm({ ...busForm, registrationNumber: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Route Name / Stops Sequence *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. ECIL -> Kushaiguda -> Anurag University"
                  value={busForm.routeName}
                  onChange={(e) => setBusForm({ ...busForm, routeName: e.target.value })}
                />
              </div>

              <div className="form-row">
                <div className="form-group flex-1">
                  <label>Assign Driver</label>
                  <select
                    value={busForm.driverId}
                    onChange={(e) => setBusForm({ ...busForm, driverId: e.target.value })}
                  >
                    <option value="">-- No Driver Assigned --</option>
                    {drivers.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} ({d.username})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group flex-1">
                  <label>Seating Capacity</label>
                  <input
                    type="number"
                    min="10"
                    max="90"
                    value={busForm.seatingCapacity}
                    onChange={(e) => setBusForm({ ...busForm, seatingCapacity: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Bus Status</label>
                <select
                  value={busForm.status}
                  onChange={(e) => setBusForm({ ...busForm, status: e.target.value })}
                >
                  <option value="ACTIVE">Active</option>
                  <option value="DELAYED">Delayed</option>
                  <option value="UNDER_MAINTENANCE">Under Maintenance</option>
                  <option value="NOT_AVAILABLE">Not Available</option>
                </select>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  onClick={() => setBusModalOpen(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary-admin">
                  {editingBus ? 'Save Changes' : 'Create Bus'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. DRIVER MODAL */}
      {driverModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-box">
            <div className="modal-header">
              <h3>{editingDriver ? `Edit Driver: ${editingDriver.name}` : 'Add New Driver'}</h3>
              <button onClick={() => setDriverModalOpen(false)} className="modal-close">
                ✕
              </button>
            </div>
            <form onSubmit={handleSaveDriver} className="modal-form">
              <div className="form-group">
                <label>Driver Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Reddy"
                  value={driverForm.name}
                  onChange={(e) => setDriverForm({ ...driverForm, name: e.target.value })}
                />
              </div>

              <div className="form-row">
                <div className="form-group flex-1">
                  <label>Username / Login ID *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. driver_ramesh"
                    value={driverForm.username}
                    onChange={(e) => setDriverForm({ ...driverForm, username: e.target.value })}
                  />
                </div>
                <div className="form-group flex-1">
                  <label>{editingDriver ? 'Password (Leave blank to keep)' : 'Password *'}</label>
                  <input
                    type="password"
                    placeholder="Enter password"
                    required={!editingDriver}
                    value={driverForm.password}
                    onChange={(e) => setDriverForm({ ...driverForm, password: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group flex-1">
                  <label>Phone Number *</label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 9876543210"
                    value={driverForm.phoneNumber}
                    onChange={(e) => setDriverForm({ ...driverForm, phoneNumber: e.target.value })}
                  />
                </div>
                <div className="form-group flex-1">
                  <label>Assign to Bus</label>
                  <select
                    value={driverForm.busId}
                    onChange={(e) => setDriverForm({ ...driverForm, busId: e.target.value })}
                  >
                    <option value="">-- No Bus --</option>
                    {buses.map((b) => (
                      <option key={b.id} value={b.id}>
                        Bus #{b.busNumber} ({b.routeName || 'Route'})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Assigned Route</label>
                <input
                  type="text"
                  placeholder="e.g. ECIL - Kushaiguda - Rampally - AU"
                  value={driverForm.assignedRoute}
                  onChange={(e) =>
                    setDriverForm({ ...driverForm, assignedRoute: e.target.value })
                  }
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  onClick={() => setDriverModalOpen(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary-admin">
                  {editingDriver ? 'Save Changes' : 'Register Driver'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. STUDENT MODAL */}
      {studentModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-box">
            <div className="modal-header">
              <h3>{editingStudent ? `Edit Student: ${editingStudent.name}` : 'Add New Student'}</h3>
              <button onClick={() => setStudentModalOpen(false)} className="modal-close">
                ✕
              </button>
            </div>
            <form onSubmit={handleSaveStudent} className="modal-form">
              <div className="form-row">
                <div className="form-group flex-1">
                  <label>Student Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Bhavana Sharma"
                    value={studentForm.name}
                    onChange={(e) => setStudentForm({ ...studentForm, name: e.target.value })}
                  />
                </div>
                <div className="form-group flex-1">
                  <label>Roll Number *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 21AU1A0588"
                    value={studentForm.rollNumber}
                    onChange={(e) => setStudentForm({ ...studentForm, rollNumber: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group flex-1">
                  <label>Username *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. student1"
                    value={studentForm.username}
                    onChange={(e) => setStudentForm({ ...studentForm, username: e.target.value })}
                  />
                </div>
                <div className="form-group flex-1">
                  <label>{editingStudent ? 'Password (Leave blank to keep)' : 'Password *'}</label>
                  <input
                    type="password"
                    placeholder="Enter password"
                    required={!editingStudent}
                    value={studentForm.password}
                    onChange={(e) => setStudentForm({ ...studentForm, password: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group flex-1">
                  <label>Assigned Bus</label>
                  <select
                    value={studentForm.selectedBusId}
                    onChange={(e) =>
                      setStudentForm({ ...studentForm, selectedBusId: e.target.value })
                    }
                  >
                    <option value="">-- Select Bus --</option>
                    {buses.map((b) => (
                      <option key={b.id} value={b.id}>
                        Bus #{b.busNumber} ({b.routeName || 'Route'})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group flex-1">
                  <label>Designated Route</label>
                  <input
                    type="text"
                    placeholder="e.g. ECIL - AU"
                    value={studentForm.assignedRoute}
                    onChange={(e) =>
                      setStudentForm({ ...studentForm, assignedRoute: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  onClick={() => setStudentModalOpen(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary-admin">
                  {editingStudent ? 'Save Changes' : 'Register Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. DELAY ACTION MODAL */}
      {delayModalOpen && activeDelay && (
        <div className="modal-backdrop">
          <div className="modal-box">
            <div className="modal-header">
              <h3>⚠️ Review Delay Report: Bus {activeDelay.busNumber || (activeDelay.bus ? activeDelay.bus.busNumber : '')}</h3>
              <button onClick={() => setDelayModalOpen(false)} className="modal-close">
                ✕
              </button>
            </div>
            <form onSubmit={handleProcessDelay} className="modal-form">
              <div className="delay-review-box">
                <div>
                  <strong>Reported Reason:</strong> {activeDelay.reason}
                </div>
                <div>
                  <strong>Driver Duration:</strong> {activeDelay.expectedDelayDuration}
                </div>
                <div>
                  <strong>Driver ETA:</strong> {activeDelay.estimatedArrivalTime}
                </div>
                {activeDelay.additionalMessage && (
                  <div>
                    <strong>Driver Notes:</strong> {activeDelay.additionalMessage}
                  </div>
                )}
              </div>

              <div className="form-group">
                <label>Confirmed Revised Arrival Time *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 9:15 AM"
                  value={delayActionForm.confirmedArrivalTime}
                  onChange={(e) =>
                    setDelayActionForm({
                      ...delayActionForm,
                      confirmedArrivalTime: e.target.value
                    })
                  }
                />
              </div>

              <div className="form-group">
                <label>Notification Message for Students *</label>
                <textarea
                  rows="3"
                  required
                  value={delayActionForm.notificationMessage}
                  onChange={(e) =>
                    setDelayActionForm({
                      ...delayActionForm,
                      notificationMessage: e.target.value
                    })
                  }
                />
              </div>

              <div className="form-group">
                <label>Target Audience</label>
                <select
                  value={delayActionForm.targetAudience}
                  onChange={(e) =>
                    setDelayActionForm({ ...delayActionForm, targetAudience: e.target.value })
                  }
                >
                  <option value="ROUTE_STUDENTS">
                    Students assigned to this Route / Bus only (Recommended)
                  </option>
                  <option value="ALL_STUDENTS">All Registered Students</option>
                </select>
              </div>

              <div className="form-checkbox">
                <label>
                  <input
                    type="checkbox"
                    checked={delayActionForm.updateBusStatus}
                    onChange={(e) =>
                      setDelayActionForm({
                        ...delayActionForm,
                        updateBusStatus: e.target.checked
                      })
                    }
                  />
                  Automatically update Bus {activeDelay.busNumber || (activeDelay.bus ? activeDelay.bus.busNumber : '')} status to <strong>DELAYED</strong>
                </label>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  onClick={() => setDelayModalOpen(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary-admin btn-warn-action">
                  Approve & Broadcast to Students
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. HOLIDAY MODAL */}
      {holidayModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-box">
            <div className="modal-header">
              <h3>{editingHoliday ? 'Edit Holiday' : 'Add College Holiday'}</h3>
              <button onClick={() => setHolidayModalOpen(false)} className="modal-close">
                ✕
              </button>
            </div>
            <form onSubmit={handleSaveHoliday} className="modal-form">
              <div className="form-row">
                <div className="form-group flex-1">
                  <label>Holiday Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Diwali / Republic Day"
                    value={holidayForm.holidayName}
                    onChange={(e) =>
                      setHolidayForm({ ...holidayForm, holidayName: e.target.value })
                    }
                  />
                </div>
                <div className="form-group flex-1">
                  <label>Holiday Date *</label>
                  <input
                    type="date"
                    required
                    value={holidayForm.holidayDate}
                    onChange={(e) =>
                      setHolidayForm({ ...holidayForm, holidayDate: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Description</label>
                <input
                  type="text"
                  placeholder="e.g. National public holiday celebration"
                  value={holidayForm.description}
                  onChange={(e) =>
                    setHolidayForm({ ...holidayForm, description: e.target.value })
                  }
                />
              </div>

              <div className="form-checkbox" style={{ margin: '1rem 0' }}>
                <label>
                  <input
                    type="checkbox"
                    checked={holidayForm.busServiceAvailable}
                    onChange={(e) =>
                      setHolidayForm({
                        ...holidayForm,
                        busServiceAvailable: e.target.checked
                      })
                    }
                  />
                  <strong>Are bus services running on this holiday?</strong> (Uncheck to suspend services)
                </label>
              </div>

              {holidayForm.busServiceAvailable ? (
                <div className="form-group">
                  <label>Special Bus Timings</label>
                  <input
                    type="text"
                    placeholder="e.g. Departs campus at 1:30 PM"
                    value={holidayForm.specialTimings}
                    onChange={(e) =>
                      setHolidayForm({ ...holidayForm, specialTimings: e.target.value })
                    }
                  />
                </div>
              ) : (
                <div className="alert-notice-box">
                  🛑 On this day, student dashboard will prominently show:
                  <em> "Today is a college holiday. No college bus services are available today."</em> and live tracking will be suspended.
                </div>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  onClick={() => setHolidayModalOpen(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary-admin">
                  Save Holiday
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. EVENT MODAL */}
      {eventModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-box">
            <div className="modal-header">
              <h3>{editingEvent ? 'Edit College Event' : 'Schedule College Event'}</h3>
              <button onClick={() => setEventModalOpen(false)} className="modal-close">
                ✕
              </button>
            </div>
            <form onSubmit={handleSaveEvent} className="modal-form">
              <div className="form-row">
                <div className="form-group flex-1">
                  <label>Event Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Annual Tech Fest 2026 / Sports Meet"
                    value={eventForm.eventName}
                    onChange={(e) => setEventForm({ ...eventForm, eventName: e.target.value })}
                  />
                </div>
                <div className="form-group flex-1">
                  <label>Event Date *</label>
                  <input
                    type="date"
                    required
                    value={eventForm.eventDate}
                    onChange={(e) => setEventForm({ ...eventForm, eventDate: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Description</label>
                <input
                  type="text"
                  placeholder="e.g. Special schedule with late evening return buses"
                  value={eventForm.description}
                  onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
                />
              </div>

              <div className="form-row">
                <div className="form-group flex-1">
                  <label>Special Arrival Time</label>
                  <input
                    type="text"
                    placeholder="e.g. 08:45 AM"
                    value={eventForm.specialArrivalTime}
                    onChange={(e) =>
                      setEventForm({ ...eventForm, specialArrivalTime: e.target.value })
                    }
                  />
                </div>
                <div className="form-group flex-1">
                  <label>Special Departure from Campus</label>
                  <input
                    type="text"
                    placeholder="e.g. 05:30 PM"
                    value={eventForm.specialDepartureTime}
                    onChange={(e) =>
                      setEventForm({ ...eventForm, specialDepartureTime: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Bus Service Status on this Event Day</label>
                <select
                  value={eventForm.serviceStatus}
                  onChange={(e) =>
                    setEventForm({ ...eventForm, serviceStatus: e.target.value })
                  }
                >
                  <option value="SPECIAL_SCHEDULE">Operating on Special Schedule</option>
                  <option value="REGULAR">Operating on Regular Schedule</option>
                  <option value="SUSPENDED">Bus Services Suspended</option>
                </select>
              </div>

              <div className="form-group">
                <label>Operating Buses / Routes</label>
                <input
                  type="text"
                  placeholder="e.g. All Designated Routes (Bus #101, Bus #102)"
                  value={eventForm.operatingBuses}
                  onChange={(e) => setEventForm({ ...eventForm, operatingBuses: e.target.value })}
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  onClick={() => setEventModalOpen(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary-admin">
                  Save Event Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 7. ANNOUNCEMENT MODAL */}
      {announcementModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-box">
            <div className="modal-header">
              <h3>📢 Compose Student Announcement</h3>
              <button onClick={() => setAnnouncementModalOpen(false)} className="modal-close">
                ✕
              </button>
            </div>
            <form onSubmit={handleCreateAnnouncement} className="modal-form">
              <div className="form-group">
                <label>Announcement Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Revised Evening Bus Timing for Tech Fest"
                  value={announcementForm.title}
                  onChange={(e) =>
                    setAnnouncementForm({ ...announcementForm, title: e.target.value })
                  }
                />
              </div>

              <div className="form-group">
                <label>Category *</label>
                <select
                  value={announcementForm.category}
                  onChange={(e) =>
                    setAnnouncementForm({ ...announcementForm, category: e.target.value })
                  }
                >
                  <option value="BUS_DELAY">Bus Delay</option>
                  <option value="HOLIDAY_NOTICE">Holiday Notice</option>
                  <option value="COLLEGE_EVENT">College Event</option>
                  <option value="SCHEDULE_CHANGE">Schedule Change</option>
                  <option value="BUS_CANCELLATION">Bus Cancellation</option>
                  <option value="GENERAL_ANNOUNCEMENT">General Announcement</option>
                </select>
              </div>

              <div className="form-group">
                <label>Message Content *</label>
                <textarea
                  rows="4"
                  required
                  placeholder="Enter message details to display to students..."
                  value={announcementForm.message}
                  onChange={(e) =>
                    setAnnouncementForm({ ...announcementForm, message: e.target.value })
                  }
                />
              </div>

              <div className="form-row">
                <div className="form-group flex-1">
                  <label>Target Audience</label>
                  <select
                    value={announcementForm.targetAudience}
                    onChange={(e) =>
                      setAnnouncementForm({
                        ...announcementForm,
                        targetAudience: e.target.value
                      })
                    }
                  >
                    <option value="ALL_STUDENTS">All Registered Students</option>
                    <option value="ROUTE_STUDENTS">Specific Route Students</option>
                    <option value="SPECIFIC_BUS">Specific Bus Only</option>
                  </select>
                </div>
                {announcementForm.targetAudience === 'SPECIFIC_BUS' && (
                  <div className="form-group flex-1">
                    <label>Select Target Bus</label>
                    <select
                      value={announcementForm.targetBusId}
                      onChange={(e) =>
                        setAnnouncementForm({
                          ...announcementForm,
                          targetBusId: e.target.value
                        })
                      }
                    >
                      <option value="">-- Choose Bus --</option>
                      {buses.map((b) => (
                        <option key={b.id} value={b.id}>
                          Bus #{b.busNumber}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                {announcementForm.targetAudience === 'ROUTE_STUDENTS' && (
                  <div className="form-group flex-1">
                    <label>Route Identifier</label>
                    <input
                      type="text"
                      placeholder="e.g. ECIL"
                      value={announcementForm.targetRoute}
                      onChange={(e) =>
                        setAnnouncementForm({
                          ...announcementForm,
                          targetRoute: e.target.value
                        })
                      }
                    />
                  </div>
                )}
              </div>

              <div className="form-checkbox">
                <label>
                  <input
                    type="checkbox"
                    checked={announcementForm.isUrgent}
                    onChange={(e) =>
                      setAnnouncementForm({
                        ...announcementForm,
                        isUrgent: e.target.checked
                      })
                    }
                  />
                  Mark as <strong>Urgent Notice</strong> (Highlights in red on student dashboard)
                </label>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  onClick={() => setAnnouncementModalOpen(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary-admin">
                  Publish to Students
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 8. SCHEDULE MODAL */}
      {scheduleModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-box">
            <div className="modal-header">
              <h3>{editingSchedule ? 'Edit Schedule' : 'Create Bus Schedule Entry'}</h3>
              <button onClick={() => setScheduleModalOpen(false)} className="modal-close">
                ✕
              </button>
            </div>
            <form onSubmit={handleSaveSchedule} className="modal-form">
              <div className="form-row">
                <div className="form-group flex-1">
                  <label>Assign to Bus</label>
                  <select
                    value={scheduleForm.busId}
                    onChange={(e) =>
                      setScheduleForm({ ...scheduleForm, busId: e.target.value })
                    }
                  >
                    {buses.map((b) => (
                      <option key={b.id} value={b.id}>
                        Bus #{b.busNumber}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group flex-1">
                  <label>Schedule Type *</label>
                  <select
                    value={scheduleForm.scheduleType}
                    onChange={(e) =>
                      setScheduleForm({ ...scheduleForm, scheduleType: e.target.value })
                    }
                  >
                    <option value="REGULAR">Regular Schedule</option>
                    <option value="SPECIAL_EVENT">Special Event Override</option>
                    <option value="HOLIDAY_SPECIAL">Holiday Special</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Route Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. ECIL - Kushaiguda - AU"
                  value={scheduleForm.routeName}
                  onChange={(e) =>
                    setScheduleForm({ ...scheduleForm, routeName: e.target.value })
                  }
                />
              </div>

              <div className="form-row">
                <div className="form-group flex-1">
                  <label>Departure Time *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 08:00 AM"
                    value={scheduleForm.departureTime}
                    onChange={(e) =>
                      setScheduleForm({ ...scheduleForm, departureTime: e.target.value })
                    }
                  />
                </div>
                <div className="form-group flex-1">
                  <label>Arrival Time at Campus *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 09:00 AM"
                    value={scheduleForm.arrivalTime}
                    onChange={(e) =>
                      setScheduleForm({ ...scheduleForm, arrivalTime: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Designated Stops Sequence</label>
                <input
                  type="text"
                  placeholder="e.g. Stop 1, Stop 2, Stop 3..."
                  value={scheduleForm.stops}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, stops: e.target.value })}
                />
              </div>

              {scheduleForm.scheduleType !== 'REGULAR' && (
                <div className="form-group">
                  <label>Applicable Date (Overrides regular schedule on this date)</label>
                  <input
                    type="date"
                    value={scheduleForm.applicableDate}
                    onChange={(e) =>
                      setScheduleForm({ ...scheduleForm, applicableDate: e.target.value })
                    }
                  />
                </div>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  onClick={() => setScheduleModalOpen(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary-admin">
                  Save Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
