package com.college.bustracker.dto;

public class DelayActionRequest {
    private String status; // "APPROVED_NOTIFIED", "RESOLVED"
    private String confirmedArrivalTime;
    private String notificationMessage;
    private String targetAudience; // "ALL_STUDENTS" or "AFFECTED_ROUTE_ONLY"

    public DelayActionRequest() {}

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getConfirmedArrivalTime() { return confirmedArrivalTime; }
    public void setConfirmedArrivalTime(String confirmedArrivalTime) { this.confirmedArrivalTime = confirmedArrivalTime; }

    public String getNotificationMessage() { return notificationMessage; }
    public void setNotificationMessage(String notificationMessage) { this.notificationMessage = notificationMessage; }

    public String getTargetAudience() { return targetAudience; }
    public void setTargetAudience(String targetAudience) { this.targetAudience = targetAudience; }
}
