package com.college.bustracker.dto;

import java.time.LocalDateTime;

public class BusResponse {
    private Long id;
    private String busNumber;
    private String driverName;
    private String driverUsername;
    private String registrationNumber;
    private String routeName;
    private Integer seatingCapacity;
    private String status;

    public BusResponse() {}

    public BusResponse(Long id, String busNumber, String driverName, String driverUsername) {
        this.id = id;
        this.busNumber = busNumber;
        this.driverName = driverName;
        this.driverUsername = driverUsername;
        this.status = "Active";
    }

    public BusResponse(Long id, String busNumber, String driverName, String driverUsername,
                       String registrationNumber, String routeName, Integer seatingCapacity, String status) {
        this.id = id;
        this.busNumber = busNumber;
        this.driverName = driverName;
        this.driverUsername = driverUsername;
        this.registrationNumber = registrationNumber;
        this.routeName = routeName;
        this.seatingCapacity = seatingCapacity;
        this.status = status != null ? status : "Active";
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getBusNumber() {
        return busNumber;
    }

    public void setBusNumber(String busNumber) {
        this.busNumber = busNumber;
    }

    public String getDriverName() {
        return driverName;
    }

    public void setDriverName(String driverName) {
        this.driverName = driverName;
    }

    public String getDriverUsername() {
        return driverUsername;
    }

    public void setDriverUsername(String driverUsername) {
        this.driverUsername = driverUsername;
    }

    public String getRegistrationNumber() {
        return registrationNumber;
    }

    public void setRegistrationNumber(String registrationNumber) {
        this.registrationNumber = registrationNumber;
    }

    public String getRouteName() {
        return routeName;
    }

    public void setRouteName(String routeName) {
        this.routeName = routeName;
    }

    public Integer getSeatingCapacity() {
        return seatingCapacity;
    }

    public void setSeatingCapacity(Integer seatingCapacity) {
        this.seatingCapacity = seatingCapacity;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
