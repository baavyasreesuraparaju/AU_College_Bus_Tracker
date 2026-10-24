package com.college.bustracker.controller;

import com.college.bustracker.dto.*;
import com.college.bustracker.entity.BusLocation;
import com.college.bustracker.entity.Trip;
import com.college.bustracker.service.BusTrackingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class BusTrackingController {

    @Autowired
    private BusTrackingService busTrackingService;

    // 1. Authentication
    @PostMapping("/auth/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        try {
            LoginResponse response = busTrackingService.authenticate(request);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
        }
    }

    // 1b. Registration
    @PostMapping("/auth/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {
        try {
            LoginResponse response = busTrackingService.register(request);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
        }
    }

    // 2. Bus listing
    @GetMapping("/buses")
    public ResponseEntity<List<BusResponse>> getBuses() {
        return ResponseEntity.ok(busTrackingService.getAllBuses());
    }

    // 3. Driver: Start Trip
    @PostMapping("/trips/start")
    public ResponseEntity<?> startTrip(@RequestBody TripRequest request) {
        try {
            Trip trip = busTrackingService.startTrip(request);
            return ResponseEntity.ok(trip);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
        }
    }

    // 4. Driver: Stop Trip
    @PostMapping("/trips/stop")
    public ResponseEntity<?> stopTrip(@RequestBody TripRequest request) {
        try {
            Trip trip = busTrackingService.stopTrip(request);
            return ResponseEntity.ok(trip);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
        }
    }

    // 5. Driver: Send GPS coordinates
    @PostMapping("/locations/update")
    public ResponseEntity<?> updateLocation(@RequestBody LocationUpdateRequest request) {
        try {
            BusLocation location = busTrackingService.recordLocation(request);
            return ResponseEntity.ok(location);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
        }
    }

    // 6. Student: Retrieve latest location of a bus
    @GetMapping("/locations/latest/{busId}")
    public ResponseEntity<?> getLatestLocation(@PathVariable("busId") Long busId) {
        LocationResponse location = busTrackingService.getLatestLocation(busId);
        return ResponseEntity.ok(location);
    }

    // 7. Student/Driver: Check trip status
    @GetMapping("/trips/status/{busId}")
    public ResponseEntity<TripStatusResponse> getTripStatus(@PathVariable("busId") Long busId) {
        return ResponseEntity.ok(busTrackingService.getTripStatus(busId));
    }

    // 8. Driver: Submit Delay Report
    @Autowired
    private com.college.bustracker.service.AdminService adminService;

    @PostMapping("/delays/report")
    public ResponseEntity<?> submitDelayReport(@RequestBody DelayReportRequest request) {
        try {
            return ResponseEntity.ok(adminService.submitDelayReport(request));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
        }
    }

    // 9. Student: Get In-App Announcements & Calendar Notices
    @GetMapping("/announcements/student/{busId}")
    public ResponseEntity<?> getAnnouncementsForStudent(@PathVariable("busId") Long busId) {
        return ResponseEntity.ok(adminService.getAnnouncementsForStudent(busId));
    }

    @GetMapping("/announcements/all")
    public ResponseEntity<?> getAllAnnouncements() {
        return ResponseEntity.ok(adminService.getAllAnnouncements());
    }

    // 10. Student: Check Today's Bus Service Status (Holiday / Event check)
    @GetMapping("/service/today-status")
    public ResponseEntity<?> getTodayServiceStatus() {
        return ResponseEntity.ok(adminService.getSummary());
    }

    // Helper error response DTO
    public static class ErrorResponse {
        private String message;
        public ErrorResponse(String message) { this.message = message; }
        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
    }
}
