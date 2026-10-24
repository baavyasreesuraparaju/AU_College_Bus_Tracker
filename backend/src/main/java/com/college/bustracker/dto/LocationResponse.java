package com.college.bustracker.dto;

import java.time.LocalDateTime;

public class LocationResponse {
    private Long id;
    private Long busId;
    private Double latitude;
    private Double longitude;
    private LocalDateTime timestamp;

    public LocationResponse() {}

    public LocationResponse(Long id, Long busId, Double latitude, Double longitude, LocalDateTime timestamp) {
        this.id = id;
        this.busId = busId;
        this.latitude = latitude;
        this.longitude = longitude;
        this.timestamp = timestamp;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getBusId() {
        return busId;
    }

    public void setBusId(Long busId) {
        this.busId = busId;
    }

    public Double getLatitude() {
        return latitude;
    }

    public void setLatitude(Double latitude) {
        this.latitude = latitude;
    }

    public Double getLongitude() {
        return longitude;
    }

    public void setLongitude(Double longitude) {
        this.longitude = longitude;
    }

    public LocalDateTime getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(LocalDateTime timestamp) {
        this.timestamp = timestamp;
    }
}
