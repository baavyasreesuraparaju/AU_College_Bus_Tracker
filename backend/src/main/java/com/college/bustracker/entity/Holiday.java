package com.college.bustracker.entity;

import com.fasterxml.jackson.annotation.JsonAlias;
import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "holidays")
public class Holiday {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    @JsonAlias("holidayName")
    private String name;

    @Column(nullable = false)
    private LocalDate holidayDate;

    @Column(length = 500)
    private String description;

    @Column(nullable = false)
    private boolean busServiceAvailable; // true: available with special timing, false: suspended

    @JsonAlias("specialTimings")
    private String specialBusTimings; // e.g., "Depart campus at 01:30 PM"

    public Holiday() {}

    public Holiday(String name, LocalDate holidayDate, String description, boolean busServiceAvailable, String specialBusTimings) {
        this.name = name;
        this.holidayDate = holidayDate;
        this.description = description;
        this.busServiceAvailable = busServiceAvailable;
        this.specialBusTimings = specialBusTimings;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getHolidayName() { return name; }

    public LocalDate getHolidayDate() { return holidayDate; }
    public void setHolidayDate(LocalDate holidayDate) { this.holidayDate = holidayDate; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public boolean isBusServiceAvailable() { return busServiceAvailable; }
    public void setBusServiceAvailable(boolean busServiceAvailable) { this.busServiceAvailable = busServiceAvailable; }

    public String getSpecialBusTimings() { return specialBusTimings; }
    public void setSpecialBusTimings(String specialBusTimings) { this.specialBusTimings = specialBusTimings; }

    public String getSpecialTimings() { return specialBusTimings; }
}
