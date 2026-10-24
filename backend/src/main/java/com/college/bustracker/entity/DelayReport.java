package com.college.bustracker.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "delay_reports")
public class DelayReport {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "bus_id", nullable = false)
    private Bus bus;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "driver_id", nullable = false)
    private User driver;

    @Column(nullable = false)
    private String reason;

    @Column(nullable = false)
    private String expectedDelayDuration; // e.g., "20 mins"

    @Column(nullable = false)
    private String estimatedArrivalTime; // e.g., "09:15 AM"

    @Column(length = 500)
    private String additionalMessage;

    @Column(nullable = false)
    private LocalDateTime reportedAt;

    @Column(nullable = false)
    private String status; // "PENDING", "APPROVED_NOTIFIED", "RESOLVED"

    private String confirmedArrivalTime;

    @Column(length = 500)
    private String adminNotificationMessage;

    public DelayReport() {}

    public DelayReport(Bus bus, User driver, String reason, String expectedDelayDuration, 
                       String estimatedArrivalTime, String additionalMessage) {
        this.bus = bus;
        this.driver = driver;
        this.reason = reason;
        this.expectedDelayDuration = expectedDelayDuration;
        this.estimatedArrivalTime = estimatedArrivalTime;
        this.additionalMessage = additionalMessage;
        this.reportedAt = LocalDateTime.now();
        this.status = "PENDING";
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Bus getBus() { return bus; }
    public void setBus(Bus bus) { this.bus = bus; }

    public User getDriver() { return driver; }
    public void setDriver(User driver) { this.driver = driver; }

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }

    public String getExpectedDelayDuration() { return expectedDelayDuration; }
    public void setExpectedDelayDuration(String expectedDelayDuration) { this.expectedDelayDuration = expectedDelayDuration; }

    public String getEstimatedArrivalTime() { return estimatedArrivalTime; }
    public void setEstimatedArrivalTime(String estimatedArrivalTime) { this.estimatedArrivalTime = estimatedArrivalTime; }

    public String getAdditionalMessage() { return additionalMessage; }
    public void setAdditionalMessage(String additionalMessage) { this.additionalMessage = additionalMessage; }

    public LocalDateTime getReportedAt() { return reportedAt; }
    public void setReportedAt(LocalDateTime reportedAt) { this.reportedAt = reportedAt; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getConfirmedArrivalTime() { return confirmedArrivalTime; }
    public void setConfirmedArrivalTime(String confirmedArrivalTime) { this.confirmedArrivalTime = confirmedArrivalTime; }

    public String getAdminNotificationMessage() { return adminNotificationMessage; }
    public void setAdminNotificationMessage(String adminNotificationMessage) { this.adminNotificationMessage = adminNotificationMessage; }
}
