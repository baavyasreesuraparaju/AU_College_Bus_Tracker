package com.college.bustracker.dto;

public class TripStatusResponse {
    private boolean active;
    private Long tripId;
    private LocationResponse lastLocation;

    public TripStatusResponse() {}

    public TripStatusResponse(boolean active, Long tripId, LocationResponse lastLocation) {
        this.active = active;
        this.tripId = tripId;
        this.lastLocation = lastLocation;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }

    public Long getTripId() {
        return tripId;
    }

    public void setTripId(Long tripId) {
        this.tripId = tripId;
    }

    public LocationResponse getLastLocation() {
        return lastLocation;
    }

    public void setLastLocation(LocationResponse lastLocation) {
        this.lastLocation = lastLocation;
    }
}
