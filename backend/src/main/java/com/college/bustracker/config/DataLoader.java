package com.college.bustracker.config;

import com.college.bustracker.entity.*;
import com.college.bustracker.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Configuration
public class DataLoader {

    @Bean
    CommandLineRunner initData(
            UserRepository userRepository, 
            BusRepository busRepository,
            AnnouncementRepository announcementRepository,
            HolidayRepository holidayRepository,
            CollegeEventRepository collegeEventRepository,
            BusScheduleRepository busScheduleRepository) {
        return args -> {
            // Seed Admin if not exists
            if (userRepository.findByUsername("admin").isEmpty()) {
                User admin = new User("admin", "admin123", "Chief Transport Administrator", "ADMIN");
                admin.setPhoneNumber("9848011223");
                userRepository.save(admin);
            }

            // Seed Drivers if needed
            User driver1 = userRepository.findByUsername("driver1").orElseGet(() -> {
                User d = new User("driver1", "driver123", "MuthuRaj", "DRIVER");
                d.setPhoneNumber("9848123456");
                d.setAssignedRoute("Uppal – Narapally – Anurag University");
                return userRepository.save(d);
            });

            User driver2 = userRepository.findByUsername("driver2").orElseGet(() -> {
                User d = new User("driver2", "driver123", "Seenu", "DRIVER");
                d.setPhoneNumber("9848654321");
                d.setAssignedRoute("Secunderabad – Tarnaka – Habsiguda – Anurag University");
                return userRepository.save(d);
            });

            User driver3 = userRepository.findByUsername("driver3").orElseGet(() -> {
                User d = new User("driver3", "driver123", "Ramesh", "DRIVER");
                d.setPhoneNumber("9848999888");
                d.setAssignedRoute("ECIL – Kushaiguda – Nagaram – Rampally – Anurag University");
                return userRepository.save(d);
            });

            // Seed Buses if table is empty, or ensure default fleet driver alignment
            if (busRepository.count() == 0) {
                Bus b1 = new Bus("101", "TS 08 UB 1001", "Uppal – Narapally – Anurag University", 52, "Active", driver1);
                Bus b2 = new Bus("102", "TS 08 UB 1002", "ECIL – Kushaiguda – Nagaram – Rampally – Anurag University", 52, "Active", driver3);
                Bus b3 = new Bus("103", "TS 08 UB 1003", "Secunderabad – Tarnaka – Habsiguda – Anurag University", 50, "Active", driver2);
                busRepository.save(b1);
                busRepository.save(b2);
                busRepository.save(b3);
            } else {
                // Ensure default buses 101, 102, 103 align with their correct official drivers
                busRepository.findByBusNumber("101").ifPresent(b1 -> {
                    b1.setAssignedDriver(driver1);
                    b1.setRouteName("Uppal – Narapally – Anurag University");
                    busRepository.save(b1);
                });
                busRepository.findByBusNumber("102").ifPresent(b2 -> {
                    b2.setAssignedDriver(driver3);
                    b2.setRouteName("ECIL – Kushaiguda – Nagaram – Rampally – Anurag University");
                    busRepository.save(b2);
                });
                busRepository.findByBusNumber("103").ifPresent(b3 -> {
                    b3.setAssignedDriver(driver2);
                    b3.setRouteName("Secunderabad – Tarnaka – Habsiguda – Anurag University");
                    busRepository.save(b3);
                });
            }

            // Also set selectedBusId on default driver accounts for clean two-way mapping
            busRepository.findByBusNumber("101").ifPresent(b1 -> {
                driver1.setSelectedBusId(b1.getId());
                driver1.setAssignedRoute(b1.getRouteName());
                userRepository.save(driver1);
            });
            busRepository.findByBusNumber("102").ifPresent(b2 -> {
                driver3.setSelectedBusId(b2.getId());
                driver3.setAssignedRoute(b2.getRouteName());
                userRepository.save(driver3);
            });
            busRepository.findByBusNumber("103").ifPresent(b3 -> {
                driver2.setSelectedBusId(b3.getId());
                driver2.setAssignedRoute(b3.getRouteName());
                userRepository.save(driver2);
            });

            // Seed Students
            Bus bus101 = busRepository.findByBusNumber("101").orElse(null);
            Bus bus102 = busRepository.findByBusNumber("102").orElse(null);
            Bus bus103 = busRepository.findByBusNumber("103").orElse(null);

            if (userRepository.findByUsername("baavya").isEmpty()) {
                User baavya = new User("baavya", "student123", "Baavya", "STUDENT", bus101 != null ? bus101.getId() : null);
                baavya.setRollNumber("22H61A0500");
                baavya.setPhoneNumber("9848001122");
                userRepository.save(baavya);
            }
            if (userRepository.findByUsername("alex").isEmpty()) {
                User alex = new User("alex", "student123", "Alex Johnson", "STUDENT", bus102 != null ? bus102.getId() : null);
                alex.setRollNumber("22H61A0501");
                alex.setPhoneNumber("9848112233");
                userRepository.save(alex);
            }
            if (userRepository.findByUsername("student1").isEmpty()) {
                User s1 = new User("student1", "student123", "Alex Johnson", "STUDENT", bus102 != null ? bus102.getId() : null);
                s1.setRollNumber("22H61A0501");
                s1.setPhoneNumber("9848112233");
                userRepository.save(s1);
            }
            if (userRepository.findByUsername("priya").isEmpty()) {
                User priya = new User("priya", "student123", "Priya Sharma", "STUDENT", bus103 != null ? bus103.getId() : null);
                priya.setRollNumber("22H61A0502");
                priya.setPhoneNumber("9848334455");
                userRepository.save(priya);
            }
            if (userRepository.findByUsername("student2").isEmpty()) {
                User s2 = new User("student2", "student123", "Priya Sharma", "STUDENT", bus103 != null ? bus103.getId() : null);
                s2.setRollNumber("22H61A0502");
                s2.setPhoneNumber("9848334455");
                userRepository.save(s2);
            }

            // Seed Anurag University Almanac 2025-26 official holidays
            if (holidayRepository.findByHolidayDate(LocalDate.of(2025, 9, 28)).isEmpty()) {
                holidayRepository.save(new Holiday(
                        "Dussehra Vacation", 
                        LocalDate.of(2025, 9, 28), 
                        "Anurag University Almanac 2025-26 Dussehra Vacation (8 days: 28.09.2025 to 05.10.2025)", 
                        false, 
                        null
                ));
            }
            if (holidayRepository.findByHolidayDate(LocalDate.of(2025, 11, 23)).isEmpty()) {
                holidayRepository.save(new Holiday(
                        "Semester Break (I Semester)", 
                        LocalDate.of(2025, 11, 23), 
                        "Anurag University Almanac 2025-26 Semester Break (8 days: 23.11.2025 to 30.11.2025)", 
                        false, 
                        null
                ));
            }
            if (holidayRepository.findByHolidayDate(LocalDate.of(2026, 1, 11)).isEmpty()) {
                holidayRepository.save(new Holiday(
                        "Sankranti Vacation", 
                        LocalDate.of(2026, 1, 11), 
                        "Anurag University Almanac 2025-26 Sankranti Vacation (8 days: 11.01.2026 to 18.01.2026)", 
                        false, 
                        null
                ));
            }
            if (holidayRepository.findByHolidayDate(LocalDate.of(2026, 4, 28)).isEmpty()) {
                holidayRepository.save(new Holiday(
                        "Summer Break", 
                        LocalDate.of(2026, 4, 28), 
                        "Anurag University Almanac 2025-26 Summer Break (28.04.2026 to 28.06.2026)", 
                        false, 
                        null
                ));
            }

            // Seed sample college event
            if (collegeEventRepository.count() == 0) {
                collegeEventRepository.save(new CollegeEvent(
                        "Annual Tech Fest 2026", 
                        LocalDate.now().plusDays(2), 
                        "AU Technical Symposium & Cultural Showcase", 
                        "SPECIAL_SCHEDULE", 
                        "05:30 PM", 
                        "08:30 AM", 
                        "Bus #101, Bus #102, Bus #103", 
                        "Special evening departure at 5:30 PM for all registered attendees."
                ));
            }

            // Seed initial announcements
            if (announcementRepository.count() == 0) {
                announcementRepository.save(new Announcement(
                        "Welcome to AU Bus Live Tracking Portal",
                        "Live GPS monitoring for all 3 college bus routes is now operational. Please report any route delays to transport admin.",
                        "General Announcement",
                        "ALL",
                        null,
                        "All Routes",
                        false,
                        null
                ));
            }

            // Seed initial schedules
            if (busScheduleRepository.count() == 0) {
                busRepository.findAll().forEach(b -> {
                    busScheduleRepository.save(new BusSchedule(
                            b, 
                            "REGULAR", 
                            "07:30 AM", 
                            "08:45 AM", 
                            "04:30 PM", 
                            "All 6 designated pickup stops", 
                            null, 
                            "Standard Monday-Saturday campus schedule"
                    ));
                });
            }

            System.out.println("Default AU College Bus Tracker database seed completed with Admin & Routes!");
        };
    }
}
