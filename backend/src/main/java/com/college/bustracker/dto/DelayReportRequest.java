package com.college.bustracker.dto;

public class DelayReportRequest {
    private Long busId;
    private Long driverId;
    private String reason;
    private String expectedDelayDuration;
    private String estimatedArrivalTime;
    private String additionalMessage;

    public DelayReportRequest() {}

    public Long getBusId() { return busId; }
    public void setBusId(Long busId) { this.busId = busId; }

    public Long getDriverId() { return driverId; }
    public void setDriverId(Long driverId) { this.driverId = driverId; }

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }

    public String getExpectedDelayDuration() { return expectedDelayDuration; }
    public void setExpectedDelayDuration(String expectedDelayDuration) { this.expectedDelayDuration = expectedDelayDuration; }

    public String getEstimatedArrivalTime() { return estimatedArrivalTime; }
    public void setEstimatedArrivalTime(String estimatedArrivalTime) { this.estimatedArrivalTime = estimatedArrivalTime; }

    public String getAdditionalMessage() { return additionalMessage; }
    public void setAdditionalMessage(String additionalMessage) { this.additionalMessage = additionalMessage; }
}
