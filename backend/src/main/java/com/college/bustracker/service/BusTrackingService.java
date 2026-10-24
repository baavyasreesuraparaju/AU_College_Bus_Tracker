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
public class BusTrackingService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private BusRepository busRepository;

    @Autowired
    private TripRepository tripRepository;

    @Autowired
    private BusLocationRepository busLocationRepository;

    @Autowired
    private HolidayRepository holidayRepository;

    @Autowired
    private CollegeEventRepository collegeEventRepository;

    // 1. Authentication
    @Transactional
    public LoginResponse authenticate(LoginRequest request) {
        User user = userRepository.findByUsernameAndRole(request.getUsername(), request.getRole())
                .orElseThrow(() -> new RuntimeException("Invalid credentials or role"));

        if (!user.getPassword().equals(request.getPassword())) {
            throw new RuntimeException("Invalid credentials or role");
        }

        // If student, enforce that they select their registered bus
        if ("STUDENT".equalsIgnoreCase(user.getRole())) {
            if (user.getSelectedBusId() != null) {
                // If user already registered with a bus and selected a different bus during login
                if (request.getSelectedBusId() != null && !user.getSelectedBusId().equals(request.getSelectedBusId())) {
                    Bus registeredBus = busRepository.findById(user.getSelectedBusId()).orElse(null);
                    String busLabel = registeredBus != null ? "Bus #" + registeredBus.getBusNumber() : "Bus ID " + user.getSelectedBusId();
                    throw new RuntimeException("Wrong bus route selected! You are registered for " + busLabel + ".");
                }
            } else if (request.getSelectedBusId() != null) {
                // First-time assignment if not already set
                user.setSelectedBusId(request.getSelectedBusId());
                userRepository.save(user);
            }
        }

        return new LoginResponse(user.getId(), user.getUsername(), user.getName(), user.getRole(), user.getSelectedBusId());
    }

    // 1b. Registration
    @Transactional
    public LoginResponse register(RegisterRequest request) {
        if (request.getUsername() == null || request.getUsername().trim().isEmpty()) {
            throw new RuntimeException("Username is required");
        }
        if (request.getPassword() == null || request.getPassword().trim().isEmpty()) {
            throw new RuntimeException("Password is required");
        }
        if (userRepository.findByUsername(request.getUsername().trim()).isPresent()) {
            throw new RuntimeException("Username '" + request.getUsername().trim() + "' is already taken");
        }

        String role = (request.getRole() != null && !request.getRole().trim().isEmpty()) 
                ? request.getRole().trim().toUpperCase() 
                : "STUDENT";

        String name = (request.getName() != null && !request.getName().trim().isEmpty())
                ? request.getName().trim()
                : request.getUsername().trim();

        User user = new User(request.getUsername().trim(), request.getPassword(), name, role, request.getSelectedBusId());
        User savedUser = userRepository.save(user);

        return new LoginResponse(savedUser.getId(), savedUser.getUsername(), savedUser.getName(), savedUser.getRole(), savedUser.getSelectedBusId());
    }

    // 2. Buses
    public List<BusResponse> getAllBuses() {
        return busRepository.findAll().stream().map(bus -> new BusResponse(
                bus.getId(),
                bus.getBusNumber(),
                bus.getAssignedDriver() != null ? bus.getAssignedDriver().getName() : "Unassigned",
                bus.getAssignedDriver() != null ? bus.getAssignedDriver().getUsername() : null,
                bus.getRegistrationNumber(),
                bus.getRouteName(),
                bus.getSeatingCapacity(),
                bus.getStatus()
        )).collect(Collectors.toList());
    }

    // 3. Start Trip (Driver role check)
    @Transactional
    public Trip startTrip(TripRequest request) {
        User driver = userRepository.findById(request.getDriverId())
                .orElseThrow(() -> new RuntimeException("Driver not found"));

        if (!"DRIVER".equalsIgnoreCase(driver.getRole())) {
            throw new RuntimeException("Only drivers can initiate a trip");
        }

        // Check if today is a holiday or suspended event
        LocalDate today = LocalDate.now();
        Optional<CollegeEvent> eventToday = collegeEventRepository.findByEventDate(today);
        if (eventToday.isPresent() && "SUSPENDED".equalsIgnoreCase(eventToday.get().getBusServiceStatus())) {
            throw new RuntimeException("Cannot start trip: Bus service suspended today for event: " + eventToday.get().getEventName());
        }

        Optional<Holiday> holidayToday = holidayRepository.findByHolidayDate(today);
        if (holidayToday.isPresent() && !holidayToday.get().isBusServiceAvailable()) {
            throw new RuntimeException("Cannot start trip: Today is a college holiday (" + holidayToday.get().getName() + "). Bus service is not active.");
        }

        Bus bus = busRepository.findById(request.getBusId())
                .orElseThrow(() -> new RuntimeException("Bus not found"));

        // Assign driver to this bus if unassigned or assign current active driver
        bus.setAssignedDriver(driver);
        busRepository.save(bus);

        // Close any lingering active trip for this bus
        tripRepository.findFirstByBusIdAndStatusOrderByStartTimeDesc(bus.getId(), "ACTIVE")
                .ifPresent(activeTrip -> {
                    activeTrip.setStatus("COMPLETED");
                    activeTrip.setEndTime(LocalDateTime.now());
                    tripRepository.save(activeTrip);
                });

        Trip newTrip = new Trip(bus, driver, LocalDateTime.now(), "ACTIVE");
        return tripRepository.save(newTrip);
    }

    // 4. Stop Trip
    @Transactional
    public Trip stopTrip(TripRequest request) {
        Trip activeTrip = tripRepository.findFirstByBusIdAndStatusOrderByStartTimeDesc(request.getBusId(), "ACTIVE")
                .orElseThrow(() -> new RuntimeException("No active trip found for this bus"));

        if (!activeTrip.getDriver().getId().equals(request.getDriverId())) {
            throw new RuntimeException("Only the driver who started the trip can end it");
        }

        activeTrip.setStatus("COMPLETED");
        activeTrip.setEndTime(LocalDateTime.now());
        return tripRepository.save(activeTrip);
    }

    // 5. Update GPS location
    @Transactional
    public BusLocation recordLocation(LocationUpdateRequest request) {
        User driver = userRepository.findById(request.getDriverId())
                .orElseThrow(() -> new RuntimeException("Driver not found"));

        if (!"DRIVER".equalsIgnoreCase(driver.getRole())) {
            throw new RuntimeException("Access denied: Only drivers can transmit coordinates");
        }

        Bus bus = busRepository.findById(request.getBusId())
                .orElseThrow(() -> new RuntimeException("Bus not found"));

        Trip activeTrip = tripRepository.findFirstByBusIdAndStatusOrderByStartTimeDesc(bus.getId(), "ACTIVE")
                .orElseThrow(() -> new RuntimeException("Cannot update location: No active trip currently underway"));

        if (!activeTrip.getDriver().getId().equals(driver.getId())) {
            throw new RuntimeException("Driver mismatch: You are not active on this bus's trip");
        }

        BusLocation location = new BusLocation(
                bus,
                request.getLatitude(),
                request.getLongitude(),
                LocalDateTime.now()
        );

        return busLocationRepository.save(location);
    }

    // 6. Get latest location for students
    @Transactional(readOnly = true)
    public LocationResponse getLatestLocation(Long busId) {
        return busLocationRepository.findFirstByBusIdOrderByTimestampDesc(busId)
                .map(loc -> new LocationResponse(
                        loc.getId(),
                        loc.getBus() != null ? loc.getBus().getId() : busId,
                        loc.getLatitude(),
                        loc.getLongitude(),
                        loc.getTimestamp()
                ))
                .orElse(null);
    }

    // 7. Check trip status
    @Transactional(readOnly = true)
    public TripStatusResponse getTripStatus(Long busId) {
        var activeTrip = tripRepository.findFirstByBusIdAndStatusOrderByStartTimeDesc(busId, "ACTIVE");
        var latestLoc = getLatestLocation(busId);

        if (activeTrip.isPresent()) {
            return new TripStatusResponse(true, activeTrip.get().getId(), latestLoc);
        } else {
            return new TripStatusResponse(false, null, latestLoc);
        }
    }
}
