package com.college.bustracker.dto;

import java.util.List;

public class AdminSummaryResponse {
    private long totalBuses;
    private long activeBuses;
    private long availableDrivers;
    private long delayedBuses;
    private long totalStudents;
    private String todayServiceStatus; // "NORMAL_SERVICE", "HOLIDAY_NO_SERVICE", "SPECIAL_TIMINGS", "SPECIAL_EVENT"
    private String serviceStatusMessage;
    private long pendingDelayReports;

    public AdminSummaryResponse() {}

    public AdminSummaryResponse(long totalBuses, long activeBuses, long availableDrivers, 
                                long delayedBuses, long totalStudents, String todayServiceStatus, 
                                String serviceStatusMessage, long pendingDelayReports) {
        this.totalBuses = totalBuses;
        this.activeBuses = activeBuses;
        this.availableDrivers = availableDrivers;
        this.delayedBuses = delayedBuses;
        this.totalStudents = totalStudents;
        this.todayServiceStatus = todayServiceStatus;
        this.serviceStatusMessage = serviceStatusMessage;
        this.pendingDelayReports = pendingDelayReports;
    }

    public long getTotalBuses() { return totalBuses; }
    public void setTotalBuses(long totalBuses) { this.totalBuses = totalBuses; }

    public long getActiveBuses() { return activeBuses; }
    public void setActiveBuses(long activeBuses) { this.activeBuses = activeBuses; }

    public long getAvailableDrivers() { return availableDrivers; }
    public void setAvailableDrivers(long availableDrivers) { this.availableDrivers = availableDrivers; }

    public long getDelayedBuses() { return delayedBuses; }
    public void setDelayedBuses(long delayedBuses) { this.delayedBuses = delayedBuses; }

    public long getTotalStudents() { return totalStudents; }
    public void setTotalStudents(long totalStudents) { this.totalStudents = totalStudents; }

    public String getTodayServiceStatus() { return todayServiceStatus; }
    public void setTodayServiceStatus(String todayServiceStatus) { this.todayServiceStatus = todayServiceStatus; }

    public String getServiceStatusMessage() { return serviceStatusMessage; }
    public void setServiceStatusMessage(String serviceStatusMessage) { this.serviceStatusMessage = serviceStatusMessage; }

    public long getPendingDelayReports() { return pendingDelayReports; }
    public void setPendingDelayReports(long pendingDelayReports) { this.pendingDelayReports = pendingDelayReports; }
}
