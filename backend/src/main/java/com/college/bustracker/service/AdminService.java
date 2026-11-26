package com.college.bustracker.service;

import com.college.bustracker.dto.*;
import com.college.bustracker.entity.*;
import com.college.bustracker.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class AdminService {

    @Autowired
    private BusRepository busRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DelayReportRepository delayReportRepository;

    @Autowired
    private HolidayRepository holidayRepository;

    @Autowired
    private CollegeEventRepository collegeEventRepository;

    @Autowired
    private AnnouncementRepository announcementRepository;

    @Autowired
    private BusScheduleRepository busScheduleRepository;

    @Autowired
    private BusLocationRepository busLocationRepository;

    @Autowired
    private TripRepository tripRepository;

    // 1. Dashboard summary calculation
    public AdminSummaryResponse getSummary() {
        LocalDateTime cutoff = LocalDateTime.now().minusHours(2);
        LocalDateTime freshnessCutoff = LocalDateTime.now().minusMinutes(15);
        long totalBuses = busRepository.count();
        long activeBuses = tripRepository.findAll().stream()
                .filter(t -> "ACTIVE".equalsIgnoreCase(t.getStatus()))
                .filter(t -> {
                    BusLocation loc = busLocationRepository.findFirstByBusIdOrderByTimestampDesc(t.getBus().getId()).orElse(null);
                    if (loc == null || loc.getTimestamp() == null) {
                        return t.getStartTime() != null && t.getStartTime().isAfter(freshnessCutoff);
                    }
                    return loc.getTimestamp().isAfter(freshnessCutoff);
                })
                .map(t -> t.getBus().getId())
                .distinct()
                .count();
        long availableDrivers = userRepository.findByRole("DRIVER").size();
        long delayedBuses = busRepository.findAll().stream().filter(b -> "Delayed".equalsIgnoreCase(b.getStatus())).count();
        long totalStudents = userRepository.findByRole("STUDENT").size();
        long pendingReports = delayReportRepository.findByStatusOrderByReportedAtDesc("PENDING").stream()
                .filter(r -> r.getReportedAt() != null && r.getReportedAt().isAfter(cutoff))
                .count();

        LocalDate today = LocalDate.now();
        String todayServiceStatus = "NORMAL_SERVICE";
        String serviceMessage = "All college bus routes are operating on normal schedule.";

        // Priority 1: Check today's event
        Optional<CollegeEvent> eventToday = collegeEventRepository.findByEventDate(today);
        if (eventToday.isPresent()) {
            CollegeEvent evt = eventToday.get();
            if ("SUSPENDED".equalsIgnoreCase(evt.getBusServiceStatus())) {
                todayServiceStatus = "EVENT_SUSPENDED";
                serviceMessage = "Bus service suspended today for: " + evt.getEventName();
            } else if ("SPECIAL_SCHEDULE".equalsIgnoreCase(evt.getBusServiceStatus())) {
                todayServiceStatus = "SPECIAL_EVENT";
                serviceMessage = "College Event Today: " + evt.getEventName() + " (Special Bus Timings Apply)";
            }
        } else {
            // Priority 2: Check today's holiday
            Optional<Holiday> holidayToday = holidayRepository.findByHolidayDate(today);
            if (holidayToday.isPresent()) {
                Holiday hol = holidayToday.get();
                if (!hol.isBusServiceAvailable()) {
                    todayServiceStatus = "HOLIDAY_NO_SERVICE";
                    serviceMessage = "Today is a college holiday (" + hol.getName() + "). No college bus services are available today.";
                } else {
                    todayServiceStatus = "SPECIAL_TIMINGS";
                    serviceMessage = "Holiday (" + hol.getName() + ") - Special timings: " + (hol.getSpecialBusTimings() != null ? hol.getSpecialBusTimings() : "Revised schedule");
                }
            }
        }

        return new AdminSummaryResponse(
                totalBuses, activeBuses, availableDrivers, delayedBuses, totalStudents,
                todayServiceStatus, serviceMessage, pendingReports
        );
    }

    // --- BUS CRUD ---
    public List<Bus> getAllBuses() {
        return busRepository.findAll();
    }

    @Transactional
    public Bus createBus(BusDTO dto) {
        if (dto.getBusNumber() == null || dto.getBusNumber().trim().isEmpty()) {
            throw new RuntimeException("Bus number is required");
        }
        User driver = null;
        if (dto.getAssignedDriverId() != null) {
            driver = userRepository.findById(dto.getAssignedDriverId()).orElse(null);
        }
        Bus bus = new Bus(
                dto.getBusNumber().trim(),
                dto.getRegistrationNumber(),
                dto.getRouteName(),
                dto.getSeatingCapacity() != null ? dto.getSeatingCapacity() : 50,
                dto.getStatus() != null ? dto.getStatus() : "Active",
                driver
        );
        return busRepository.save(bus);
    }

    @Transactional
    public Bus updateBus(Long id, BusDTO dto) {
        Bus bus = busRepository.findById(id).orElseThrow(() -> new RuntimeException("Bus not found"));
        if (dto.getBusNumber() != null) bus.setBusNumber(dto.getBusNumber().trim());
        if (dto.getRegistrationNumber() != null) bus.setRegistrationNumber(dto.getRegistrationNumber());
        if (dto.getRouteName() != null) bus.setRouteName(dto.getRouteName());
        if (dto.getSeatingCapacity() != null) bus.setSeatingCapacity(dto.getSeatingCapacity());
        if (dto.getStatus() != null) bus.setStatus(dto.getStatus());
        if (dto.getAssignedDriverId() != null) {
            User driver = userRepository.findById(dto.getAssignedDriverId()).orElse(null);
            bus.setAssignedDriver(driver);
        } else {
            bus.setAssignedDriver(null);
        }
        return busRepository.save(bus);
    }

    @Transactional
    public void deleteBus(Long id) {
        // Clear foreign key references before deleting bus
        userRepository.findBySelectedBusId(id).forEach(u -> {
            u.setSelectedBusId(null);
            userRepository.save(u);
        });
        busLocationRepository.deleteByBusId(id);
        tripRepository.deleteByBusId(id);
        delayReportRepository.deleteByBusId(id);
        busScheduleRepository.deleteByBusId(id);
        busRepository.deleteById(id);
    }

    // --- DRIVER CRUD ---
    public List<UserDTO> getDrivers() {
        List<Bus> allBuses = busRepository.findAll();
        return userRepository.findByRole("DRIVER").stream().map(driver -> {
            UserDTO dto = new UserDTO();
            dto.setId(driver.getId());
            dto.setUsername(driver.getUsername());
            dto.setName(driver.getName());
            dto.setRole(driver.getRole());
            dto.setPhoneNumber(driver.getPhoneNumber() != null ? driver.getPhoneNumber() : "9848012345");
            dto.setAssignedRoute(driver.getAssignedRoute());
            // find if assigned to any bus
            allBuses.stream().filter(b -> b.getAssignedDriver() != null && b.getAssignedDriver().getId().equals(driver.getId()))
                    .findFirst().ifPresent(b -> {
                        dto.setSelectedBusId(b.getId());
                        dto.setSelectedBusNumber(b.getBusNumber());
                        if (dto.getAssignedRoute() == null) dto.setAssignedRoute(b.getRouteName());
                    });
            return dto;
        }).collect(Collectors.toList());
    }

    @Transactional
    public User saveDriver(UserDTO dto) {
        User driver;
        if (dto.getId() != null) {
            driver = userRepository.findById(dto.getId()).orElseThrow(() -> new RuntimeException("Driver not found"));
            if (dto.getPassword() != null && !dto.getPassword().trim().isEmpty()) {
                driver.setPassword(dto.getPassword());
            }
        } else {
            if (dto.getUsername() == null || dto.getUsername().trim().isEmpty()) {
                throw new RuntimeException("Username is required");
            }
            if (userRepository.findByUsername(dto.getUsername().trim()).isPresent()) {
                throw new RuntimeException("Username '" + dto.getUsername().trim() + "' already exists");
            }
            driver = new User();
            driver.setRole("DRIVER");
            driver.setPassword(dto.getPassword() != null && !dto.getPassword().isEmpty() ? dto.getPassword() : "driver123");
        }
        if (dto.getUsername() != null) driver.setUsername(dto.getUsername().trim());
        if (dto.getName() != null) driver.setName(dto.getName().trim());
        if (dto.getPhoneNumber() != null) driver.setPhoneNumber(dto.getPhoneNumber());
        if (dto.getAssignedRoute() != null) driver.setAssignedRoute(dto.getAssignedRoute());
        if (dto.getSelectedBusId() != null) driver.setSelectedBusId(dto.getSelectedBusId());
        else driver.setSelectedBusId(null);

        User saved = userRepository.save(driver);

        // Unassign this driver from any previously assigned bus first
        busRepository.findAll().forEach(b -> {
            if (b.getAssignedDriver() != null && b.getAssignedDriver().getId().equals(saved.getId())) {
                if (dto.getSelectedBusId() == null || !b.getId().equals(dto.getSelectedBusId())) {
                    b.setAssignedDriver(null);
                    busRepository.save(b);
                }
            }
        });

        // Assign bus if provided
        if (dto.getSelectedBusId() != null) {
            busRepository.findById(dto.getSelectedBusId()).ifPresent(bus -> {
                bus.setAssignedDriver(saved);
                busRepository.save(bus);
                if (saved.getAssignedRoute() == null || saved.getAssignedRoute().trim().isEmpty()) {
                    saved.setAssignedRoute(bus.getRouteName());
                    userRepository.save(saved);
                }
            });
        }
        return saved;
    }

    @Transactional
    public void deleteDriver(Long id) {
        busRepository.findAll().forEach(b -> {
            if (b.getAssignedDriver() != null && b.getAssignedDriver().getId().equals(id)) {
                b.setAssignedDriver(null);
                busRepository.save(b);
            }
        });
        tripRepository.deleteByDriverId(id);
        delayReportRepository.deleteByDriverId(id);
        userRepository.deleteById(id);
    }

    // --- STUDENT CRUD ---
    public List<UserDTO> getStudents() {
        return userRepository.findByRole("STUDENT").stream().map(st -> {
            UserDTO dto = new UserDTO();
            dto.setId(st.getId());
            dto.setUsername(st.getUsername());
            dto.setName(st.getName());
            dto.setRole(st.getRole());
            dto.setSelectedBusId(st.getSelectedBusId());
            dto.setPhoneNumber(st.getPhoneNumber() != null ? st.getPhoneNumber() : "9100123456");
            dto.setRollNumber(st.getRollNumber() != null ? st.getRollNumber() : st.getUsername().toUpperCase());
            if (st.getSelectedBusId() != null) {
                busRepository.findById(st.getSelectedBusId()).ifPresent(b -> {
                    dto.setSelectedBusNumber(b.getBusNumber());
                    dto.setAssignedRoute(b.getRouteName());
                });
            }
            return dto;
        }).collect(Collectors.toList());
    }

    @Transactional
    public User saveStudent(UserDTO dto) {
        User student;
        if (dto.getId() != null) {
            student = userRepository.findById(dto.getId()).orElseThrow(() -> new RuntimeException("Student not found"));
            if (dto.getPassword() != null && !dto.getPassword().trim().isEmpty()) {
                student.setPassword(dto.getPassword());
            }
        } else {
            if (dto.getUsername() == null || dto.getUsername().trim().isEmpty()) {
                throw new RuntimeException("Username is required");
            }
            if (userRepository.findByUsername(dto.getUsername().trim()).isPresent()) {
                throw new RuntimeException("Username '" + dto.getUsername().trim() + "' already exists");
            }
            student = new User();
            student.setRole("STUDENT");
            student.setPassword(dto.getPassword() != null && !dto.getPassword().isEmpty() ? dto.getPassword() : "student123");
        }
        if (dto.getUsername() != null) student.setUsername(dto.getUsername().trim());
        if (dto.getName() != null) student.setName(dto.getName().trim());
        student.setSelectedBusId(dto.getSelectedBusId());
        if (dto.getPhoneNumber() != null) student.setPhoneNumber(dto.getPhoneNumber());
        if (dto.getRollNumber() != null) student.setRollNumber(dto.getRollNumber());
        if (dto.getAssignedRoute() != null) student.setAssignedRoute(dto.getAssignedRoute());
        return userRepository.save(student);
    }

    @Transactional
    public void deleteStudent(Long id) {
        userRepository.deleteById(id);
    }

    // --- DELAY REPORTING & ACTION ---
    public List<DelayReport> getAllDelayReports() {
        LocalDateTime cutoff = LocalDateTime.now().minusHours(2);
        List<DelayReport> all = delayReportRepository.findAllByOrderByReportedAtDesc();

        // Auto-revert bus status to Active if all its delay reports are older than 2 hours
        busRepository.findAll().forEach(bus -> {
            if ("Delayed".equalsIgnoreCase(bus.getStatus())) {
                boolean hasRecentDelay = all.stream().anyMatch(r -> 
                    r.getBus() != null && r.getBus().getId().equals(bus.getId()) && r.getReportedAt().isAfter(cutoff)
                );
                if (!hasRecentDelay) {
                    bus.setStatus("Active");
                    busRepository.save(bus);
                }
            }
        });

        // Only return delay reports from the last 2 hours (auto-disappear after 2 hrs)
        return all.stream()
                .filter(r -> r.getReportedAt() != null && r.getReportedAt().isAfter(cutoff))
                .collect(Collectors.toList());
    }

    @Transactional
    public DelayReport submitDelayReport(DelayReportRequest req) {
        Bus bus = busRepository.findById(req.getBusId()).orElseThrow(() -> new RuntimeException("Bus not found"));
        User driver = userRepository.findById(req.getDriverId()).orElseThrow(() -> new RuntimeException("Driver not found"));

        DelayReport report = new DelayReport(
                bus, driver, req.getReason(), req.getExpectedDelayDuration(),
                req.getEstimatedArrivalTime(), req.getAdditionalMessage()
        );
        DelayReport saved = delayReportRepository.save(report);

        // Update bus status to Delayed so admin can see live state
        bus.setStatus("Delayed");
        busRepository.save(bus);

        // NOTE: Students are NOT notified yet! 
        // Notification is dispatched ONLY after admin clicks "Review & Broadcast" in Admin Dashboard.

        return saved;
    }

    @Transactional
    public DelayReport processDelayReport(Long reportId, DelayActionRequest req) {
        DelayReport report = delayReportRepository.findById(reportId)
                .orElseThrow(() -> new RuntimeException("Report not found"));

        report.setStatus(req.getStatus() != null ? req.getStatus() : "APPROVED_NOTIFIED");
        report.setConfirmedArrivalTime(req.getConfirmedArrivalTime());
        report.setAdminNotificationMessage(req.getNotificationMessage());
        DelayReport saved = delayReportRepository.save(report);

        String busNum = report.getBus() != null ? report.getBus().getBusNumber() : "";
        Long busId = report.getBus() != null ? report.getBus().getId() : null;
        String routeName = report.getBus() != null ? report.getBus().getRouteName() : "";

        // Publish student in-app announcement after Admin Review & Broadcast
        String targetType = ("ALL_STUDENTS".equalsIgnoreCase(req.getTargetAudience()) || "ALL".equalsIgnoreCase(req.getTargetAudience())) 
                ? "ALL" 
                : "SPECIFIC_BUS";

        String defaultMsg = "Bus " + busNum + " is delayed due to " + report.getReason() 
                + ". Revised arrival time: " + req.getConfirmedArrivalTime() + ".";

        Announcement ann = new Announcement(
                "Bus " + busNum + " Delay Notice",
                req.getNotificationMessage() != null && !req.getNotificationMessage().trim().isEmpty() 
                        ? req.getNotificationMessage() 
                        : defaultMsg,
                "Bus Delay",
                targetType,
                busId,
                routeName,
                true,
                req.getConfirmedArrivalTime()
        );
        announcementRepository.save(ann);

        return saved;
    }

    // --- HOLIDAYS ---
    public List<Holiday> getAllHolidays() {
        return holidayRepository.findAllByOrderByHolidayDateAsc();
    }

    @Transactional
    public Holiday saveHoliday(Holiday holiday) {
        Holiday saved = holidayRepository.save(holiday);

        // If today matches, create announcement
        if (holiday.getHolidayDate() != null && holiday.getHolidayDate().equals(LocalDate.now())) {
            String msg = holiday.isBusServiceAvailable()
                    ? "Holiday Today (" + holiday.getName() + "). Special timings: " + holiday.getSpecialBusTimings()
                    : "Today is a college holiday (" + holiday.getName() + "). No college bus services are available today.";
            Announcement ann = new Announcement(
                    "Holiday Notice: " + holiday.getName(),
                    msg,
                    "Holiday Notice",
                    "ALL",
                    null,
                    "All Routes",
                    !holiday.isBusServiceAvailable(),
                    null
            );
            announcementRepository.save(ann);
        }
        return saved;
    }

    @Transactional
    public void deleteHoliday(Long id) {
        holidayRepository.deleteById(id);
    }

    // --- COLLEGE EVENTS ---
    public List<CollegeEvent> getAllEvents() {
        return collegeEventRepository.findAllByOrderByEventDateAsc();
    }

    @Transactional
    public CollegeEvent saveEvent(CollegeEvent event) {
        if (event.getBusServiceStatus() == null || event.getBusServiceStatus().trim().isEmpty()) {
            event.setBusServiceStatus("SPECIAL_SCHEDULE");
        }
        CollegeEvent saved = collegeEventRepository.save(event);

        // Publish event announcement only when creating a new event
        if (event.getId() == null) {
            Announcement ann = new Announcement(
                    "College Event: " + event.getEventName(),
                    event.getAnnouncementNotice() != null ? event.getAnnouncementNotice() : 
                    "Special bus schedule active for " + event.getEventName() + ". Operating: " + event.getOperatingBuses() + ", Departure: " + event.getSpecialDepartureTime(),
                    "College Event",
                    "ALL",
                    null,
                    event.getOperatingBuses(),
                    false,
                    event.getSpecialArrivalTime()
            );
            announcementRepository.save(ann);
        }

        return saved;
    }

    @Transactional
    public void deleteEvent(Long id) {
        collegeEventRepository.deleteById(id);
    }

    // --- ANNOUNCEMENTS ---
    public List<Announcement> getAllAnnouncements() {
        LocalDateTime cutoff = LocalDateTime.now().minusHours(2);
        return announcementRepository.findAllByOrderByPublishedAtDesc().stream()
                .filter(a -> !"Bus Delay".equalsIgnoreCase(a.getCategory()) && !"BUS_DELAY".equalsIgnoreCase(a.getCategory()) || 
                             (a.getPublishedAt() != null && a.getPublishedAt().isAfter(cutoff)))
                .collect(Collectors.toList());
    }

    public List<Announcement> getAnnouncementsForStudent(Long busId) {
        LocalDateTime cutoff = LocalDateTime.now().minusHours(2);
        List<Announcement> all = announcementRepository.findAllByOrderByPublishedAtDesc();

        Bus studentBus = null;
        if (busId != null) {
            studentBus = busRepository.findById(busId).orElse(null);
        }

        final Bus finalBus = studentBus;

        return all.stream()
                // Auto-expire 2 hours for delay announcements
                .filter(a -> (!"Bus Delay".equalsIgnoreCase(a.getCategory()) && !"BUS_DELAY".equalsIgnoreCase(a.getCategory())) || 
                             (a.getPublishedAt() != null && a.getPublishedAt().isAfter(cutoff)))
                // Strictly filter to the student's assigned bus
                .filter(a -> {
                    // 1. If announcement is targeted to a specific bus: ONLY students of that bus get it!
                    if (a.getTargetBusId() != null) {
                        return busId != null && a.getTargetBusId().equals(busId);
                    }
                    if ("SPECIFIC_BUS".equalsIgnoreCase(a.getTargetType())) {
                        return a.getTargetBusId() != null && busId != null && a.getTargetBusId().equals(busId);
                    }

                    // 2. If announcement is targeted to a specific route: ONLY students on buses that match that route get it!
                    if ("ROUTE_STUDENTS".equalsIgnoreCase(a.getTargetType()) || "SPECIFIC_ROUTE".equalsIgnoreCase(a.getTargetType())) {
                        if (a.getAffectedRoute() == null || a.getAffectedRoute().trim().isEmpty() || finalBus == null) {
                            return false;
                        }
                        String targetR = a.getAffectedRoute().toLowerCase().trim();
                        String busRoute = finalBus.getRouteName() != null ? finalBus.getRouteName().toLowerCase().trim() : "";
                        return busRoute.contains(targetR) || targetR.contains(busRoute);
                    }

                    // 3. Otherwise, general announcement for ALL students ("ALL", "ALL_STUDENTS", or null target)
                    return a.getTargetType() == null || "ALL".equalsIgnoreCase(a.getTargetType()) || "ALL_STUDENTS".equalsIgnoreCase(a.getTargetType());
                })
                .collect(Collectors.toList());
    }

    @Transactional
    public Announcement createAnnouncement(Announcement ann) {
        if (ann.getPublishedAt() == null) ann.setPublishedAt(LocalDateTime.now());
        
        // Normalize targetType based on inputs
        if (ann.getTargetBusId() != null) {
            ann.setTargetType("SPECIFIC_BUS");
            // Also enrich route name if available
            busRepository.findById(ann.getTargetBusId()).ifPresent(b -> {
                if (ann.getAffectedRoute() == null || ann.getAffectedRoute().trim().isEmpty()) {
                    ann.setAffectedRoute(b.getRouteName());
                }
            });
        } else if (ann.getAffectedRoute() != null && !ann.getAffectedRoute().trim().isEmpty() 
                   && ("ROUTE_STUDENTS".equalsIgnoreCase(ann.getTargetType()) || "SPECIFIC_ROUTE".equalsIgnoreCase(ann.getTargetType()))) {
            ann.setTargetType("ROUTE_STUDENTS");
        } else {
            ann.setTargetType("ALL");
            ann.setTargetBusId(null);
        }

        return announcementRepository.save(ann);
    }

    @Transactional
    public void deleteAnnouncement(Long id) {
        announcementRepository.deleteById(id);
    }

    // --- BUS SCHEDULES ---
    public List<BusSchedule> getAllSchedules() {
        return busScheduleRepository.findAll();
    }

    @Transactional
    public BusSchedule saveSchedule(BusSchedule schedule) {
        if (schedule.getBus() == null) {
            Bus targetBus = null;
            if (schedule.getBusId() != null) {
                targetBus = busRepository.findById(schedule.getBusId()).orElse(null);
            }
            if (targetBus == null) {
                targetBus = busRepository.findAll().stream().findFirst()
                        .orElseThrow(() -> new RuntimeException("Please select a valid bus"));
            }
            schedule.setBus(targetBus);
        }
        if (schedule.getScheduleType() == null || schedule.getScheduleType().trim().isEmpty()) {
            schedule.setScheduleType("REGULAR");
        }
        if (schedule.getDepartureTime() == null || schedule.getDepartureTime().trim().isEmpty()) {
            schedule.setDepartureTime("07:30 AM");
        }
        if (schedule.getArrivalTime() == null || schedule.getArrivalTime().trim().isEmpty()) {
            schedule.setArrivalTime("08:45 AM");
        }
        if (schedule.getReturnDepartureTime() == null || schedule.getReturnDepartureTime().trim().isEmpty()) {
            schedule.setReturnDepartureTime("04:30 PM");
        }
        return busScheduleRepository.save(schedule);
    }

    @Transactional
    public void deleteSchedule(Long id) {
        busScheduleRepository.deleteById(id);
    }
}
