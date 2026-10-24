package com.college.bustracker.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "buses")
public class Bus {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "bus_number", nullable = false, unique = true)
    private String busNumber;

    private String registrationNumber; // e.g. "TS 08 UB 4512"

    private String routeName; // e.g. "ECIL – Kushaiguda – Nagaram – Rampally – Anurag University"

    private Integer seatingCapacity; // e.g. 52

    @Column(nullable = false)
    private String status; // "Active", "Delayed", "Under Maintenance", "Not Available"

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "driver_id")
    private User assignedDriver;

    public Bus() {
        this.status = "Active";
    }

    public Bus(String busNumber, User assignedDriver) {
        this.busNumber = busNumber;
        this.assignedDriver = assignedDriver;
        this.status = "Active";
    }

    public Bus(String busNumber, String registrationNumber, String routeName, Integer seatingCapacity, String status, User assignedDriver) {
        this.busNumber = busNumber;
        this.registrationNumber = registrationNumber;
        this.routeName = routeName;
        this.seatingCapacity = seatingCapacity;
        this.status = status != null ? status : "Active";
        this.assignedDriver = assignedDriver;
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

    public User getAssignedDriver() {
        return assignedDriver;
    }

    public void setAssignedDriver(User assignedDriver) {
        this.assignedDriver = assignedDriver;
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
