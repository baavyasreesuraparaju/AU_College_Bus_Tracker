package com.college.bustracker.entity;

import com.fasterxml.jackson.annotation.JsonAlias;
import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "college_events")
public class CollegeEvent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String eventName;

    @Column(nullable = false)
    private LocalDate eventDate;

    @Column(length = 500)
    private String description;

    @Column(nullable = false)
    @JsonAlias("serviceStatus")
    private String busServiceStatus; // "SPECIAL_SCHEDULE", "SUSPENDED", "REGULAR", "DELAYED"

    private String specialDepartureTime; // e.g. "05:30 PM"
    private String specialArrivalTime;   // e.g. "08:30 AM"

    private String operatingBuses; // e.g., "All buses" or "Bus 101, Bus 102"

    @Column(length = 500)
    private String announcementNotice;

    public CollegeEvent() {}

    public CollegeEvent(String eventName, LocalDate eventDate, String description, String busServiceStatus,
                        String specialDepartureTime, String specialArrivalTime, String operatingBuses, String announcementNotice) {
        this.eventName = eventName;
        this.eventDate = eventDate;
        this.description = description;
        this.busServiceStatus = busServiceStatus;
        this.specialDepartureTime = specialDepartureTime;
        this.specialArrivalTime = specialArrivalTime;
        this.operatingBuses = operatingBuses;
        this.announcementNotice = announcementNotice;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getEventName() { return eventName; }
    public void setEventName(String eventName) { this.eventName = eventName; }

    public LocalDate getEventDate() { return eventDate; }
    public void setEventDate(LocalDate eventDate) { this.eventDate = eventDate; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getBusServiceStatus() { return busServiceStatus; }
    public void setBusServiceStatus(String busServiceStatus) { this.busServiceStatus = busServiceStatus; }

    public String getServiceStatus() { return busServiceStatus; }

    public String getSpecialDepartureTime() { return specialDepartureTime; }
    public void setSpecialDepartureTime(String specialDepartureTime) { this.specialDepartureTime = specialDepartureTime; }

    public String getSpecialArrivalTime() { return specialArrivalTime; }
    public void setSpecialArrivalTime(String specialArrivalTime) { this.specialArrivalTime = specialArrivalTime; }

    public String getOperatingBuses() { return operatingBuses; }
    public void setOperatingBuses(String operatingBuses) { this.operatingBuses = operatingBuses; }

    public String getAnnouncementNotice() { return announcementNotice; }
    public void setAnnouncementNotice(String announcementNotice) { this.announcementNotice = announcementNotice; }
}
