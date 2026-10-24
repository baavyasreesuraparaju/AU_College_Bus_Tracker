package com.college.bustracker.controller;

import com.college.bustracker.dto.*;
import com.college.bustracker.entity.*;
import com.college.bustracker.service.AdminService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @Autowired
    private AdminService adminService;

    // 1. Dashboard summary
    @GetMapping("/summary")
    public ResponseEntity<AdminSummaryResponse> getSummary() {
        return ResponseEntity.ok(adminService.getSummary());
    }

    // 2. Bus Management
    @GetMapping("/buses")
    public ResponseEntity<List<Bus>> getBuses() {
        return ResponseEntity.ok(adminService.getAllBuses());
    }

    @PostMapping("/buses")
    public ResponseEntity<?> createBus(@RequestBody BusDTO dto) {
        try {
            return ResponseEntity.ok(adminService.createBus(dto));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new BusTrackingController.ErrorResponse(e.getMessage()));
        }
    }

    @PutMapping("/buses/{id}")
    public ResponseEntity<?> updateBus(@PathVariable("id") Long id, @RequestBody BusDTO dto) {
        try {
            return ResponseEntity.ok(adminService.updateBus(id, dto));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new BusTrackingController.ErrorResponse(e.getMessage()));
        }
    }

    @DeleteMapping("/buses/{id}")
    public ResponseEntity<?> deleteBus(@PathVariable("id") Long id) {
        try {
            adminService.deleteBus(id);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new BusTrackingController.ErrorResponse(e.getMessage()));
        }
    }

    // 3. Driver Management
    @GetMapping("/drivers")
    public ResponseEntity<List<UserDTO>> getDrivers() {
        return ResponseEntity.ok(adminService.getDrivers());
    }

    @PostMapping("/drivers")
    public ResponseEntity<?> saveDriver(@RequestBody UserDTO dto) {
        try {
            return ResponseEntity.ok(adminService.saveDriver(dto));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new BusTrackingController.ErrorResponse(e.getMessage()));
        }
    }

    @DeleteMapping("/drivers/{id}")
    public ResponseEntity<?> deleteDriver(@PathVariable("id") Long id) {
        try {
            adminService.deleteDriver(id);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new BusTrackingController.ErrorResponse(e.getMessage()));
        }
    }

    // 4. Student Management
    @GetMapping("/students")
    public ResponseEntity<List<UserDTO>> getStudents() {
        return ResponseEntity.ok(adminService.getStudents());
    }

    @PostMapping("/students")
    public ResponseEntity<?> saveStudent(@RequestBody UserDTO dto) {
        try {
            return ResponseEntity.ok(adminService.saveStudent(dto));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new BusTrackingController.ErrorResponse(e.getMessage()));
        }
    }

    @DeleteMapping("/students/{id}")
    public ResponseEntity<?> deleteStudent(@PathVariable("id") Long id) {
        try {
            adminService.deleteStudent(id);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new BusTrackingController.ErrorResponse(e.getMessage()));
        }
    }

    // 5. Delay Reports (Admin Review & Action)
    @GetMapping("/delays")
    public ResponseEntity<List<DelayReport>> getDelays() {
        return ResponseEntity.ok(adminService.getAllDelayReports());
    }

    @PostMapping("/delays/{id}/action")
    public ResponseEntity<?> takeActionOnDelay(@PathVariable("id") Long id, @RequestBody DelayActionRequest req) {
        try {
            return ResponseEntity.ok(adminService.processDelayReport(id, req));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new BusTrackingController.ErrorResponse(e.getMessage()));
        }
    }

    // 6. Holidays
    @GetMapping("/holidays")
    public ResponseEntity<List<Holiday>> getHolidays() {
        return ResponseEntity.ok(adminService.getAllHolidays());
    }

    @PostMapping("/holidays")
    public ResponseEntity<?> saveHoliday(@RequestBody Holiday holiday) {
        try {
            return ResponseEntity.ok(adminService.saveHoliday(holiday));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new BusTrackingController.ErrorResponse(e.getMessage()));
        }
    }

    @DeleteMapping("/holidays/{id}")
    public ResponseEntity<?> deleteHoliday(@PathVariable("id") Long id) {
        try {
            adminService.deleteHoliday(id);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new BusTrackingController.ErrorResponse(e.getMessage()));
        }
    }

    // 7. College Events
    @GetMapping("/events")
    public ResponseEntity<List<CollegeEvent>> getEvents() {
        return ResponseEntity.ok(adminService.getAllEvents());
    }

    @PostMapping("/events")
    public ResponseEntity<?> saveEvent(@RequestBody CollegeEvent event) {
        try {
            return ResponseEntity.ok(adminService.saveEvent(event));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new BusTrackingController.ErrorResponse(e.getMessage()));
        }
    }

    @DeleteMapping("/events/{id}")
    public ResponseEntity<?> deleteEvent(@PathVariable("id") Long id) {
        try {
            adminService.deleteEvent(id);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new BusTrackingController.ErrorResponse(e.getMessage()));
        }
    }

    // 8. Announcements
    @GetMapping("/announcements")
    public ResponseEntity<List<Announcement>> getAnnouncements() {
        return ResponseEntity.ok(adminService.getAllAnnouncements());
    }

    @PostMapping("/announcements")
    public ResponseEntity<?> createAnnouncement(@RequestBody Announcement ann) {
        try {
            return ResponseEntity.ok(adminService.createAnnouncement(ann));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new BusTrackingController.ErrorResponse(e.getMessage()));
        }
    }

    @DeleteMapping("/announcements/{id}")
    public ResponseEntity<?> deleteAnnouncement(@PathVariable("id") Long id) {
        try {
            adminService.deleteAnnouncement(id);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new BusTrackingController.ErrorResponse(e.getMessage()));
        }
    }

    // 9. Bus Schedules
    @GetMapping("/schedules")
    public ResponseEntity<List<BusSchedule>> getSchedules() {
        return ResponseEntity.ok(adminService.getAllSchedules());
    }

    @PostMapping("/schedules")
    public ResponseEntity<?> saveSchedule(@RequestBody BusSchedule schedule) {
        try {
            return ResponseEntity.ok(adminService.saveSchedule(schedule));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new BusTrackingController.ErrorResponse(e.getMessage()));
        }
    }

    @DeleteMapping("/schedules/{id}")
    public ResponseEntity<?> deleteSchedule(@PathVariable("id") Long id) {
        try {
            adminService.deleteSchedule(id);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new BusTrackingController.ErrorResponse(e.getMessage()));
        }
    }
}
