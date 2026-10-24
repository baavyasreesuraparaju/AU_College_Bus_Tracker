package com.college.bustracker.dto;

public class TripRequest {
    private Long busId;
    private Long driverId;

    public TripRequest() {}

    public Long getBusId() {
        return busId;
    }

    public void setBusId(Long busId) {
        this.busId = busId;
    }

    public Long getDriverId() {
        return driverId;
    }

    public void setDriverId(Long driverId) {
        this.driverId = driverId;
    }
}
