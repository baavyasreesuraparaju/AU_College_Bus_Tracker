package com.college.bustracker.entity;

import com.fasterxml.jackson.annotation.JsonAlias;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "announcements")
public class Announcement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false, length = 1000)
    private String message;

    @Column(nullable = false)
    private String category; // "Bus Delay", "Holiday Notice", "College Event", "Schedule Change", "Bus Cancellation", "General Announcement"

    private String targetType; // "ALL", "SPECIFIC_BUS", "SPECIFIC_ROUTE"

    private Long targetBusId;

    private String affectedRoute; // e.g. "ECIL - Rampally - Anurag University"

    @JsonAlias("isUrgent")
    private boolean urgent;

    @Column(nullable = false)
    private LocalDateTime publishedAt;

    private String revisedArrivalTime;

    public Announcement() {}

    public Announcement(String title, String message, String category, String targetType, 
                        Long targetBusId, String affectedRoute, boolean urgent, String revisedArrivalTime) {
        this.title = title;
        this.message = message;
        this.category = category;
        this.targetType = targetType;
        this.targetBusId = targetBusId;
        this.affectedRoute = affectedRoute;
        this.urgent = urgent;
        this.revisedArrivalTime = revisedArrivalTime;
        this.publishedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getTargetType() { return targetType; }
    public void setTargetType(String targetType) { this.targetType = targetType; }

    public Long getTargetBusId() { return targetBusId; }
    public void setTargetBusId(Long targetBusId) { this.targetBusId = targetBusId; }

    public String getAffectedRoute() { return affectedRoute; }
    public void setAffectedRoute(String affectedRoute) { this.affectedRoute = affectedRoute; }

    public boolean isUrgent() { return urgent; }
    public void setUrgent(boolean urgent) { this.urgent = urgent; }

    public LocalDateTime getPublishedAt() { return publishedAt; }
    public void setPublishedAt(LocalDateTime publishedAt) { this.publishedAt = publishedAt; }

    public String getRevisedArrivalTime() { return revisedArrivalTime; }
    public void setRevisedArrivalTime(String revisedArrivalTime) { this.revisedArrivalTime = revisedArrivalTime; }
}
