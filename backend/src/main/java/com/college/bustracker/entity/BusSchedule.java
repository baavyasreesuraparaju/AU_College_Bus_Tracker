package com.college.bustracker.entity;

import com.fasterxml.jackson.annotation.JsonAlias;
import jakarta.persistence.*;

@Entity
@Table(name = "bus_schedules")
public class BusSchedule {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "bus_id", nullable = false)
    private Bus bus;

    @Transient
    private Long busId;

    @Transient
    private String routeName;

    @Column(nullable = false)
    private String scheduleType; // "REGULAR", "SPECIAL_EVENT", "HOLIDAY"

    @Column(nullable = false)
    private String departureTime; // e.g., "07:30 AM"

    @Column(nullable = false)
    private String arrivalTime;   // e.g., "08:45 AM"

    @Column(nullable = false)
    private String returnDepartureTime; // e.g. "04:30 PM"

    @Column(length = 500)
    @JsonAlias("stops")
    private String stopsList;

    private String applicableDate; // null for REGULAR, YYYY-MM-DD for SPECIAL_EVENT / HOLIDAY

    @Column(length = 300)
    @JsonAlias("notes")
    private String remarks;

    public BusSchedule() {}

    public BusSchedule(Bus bus, String scheduleType, String departureTime, String arrivalTime, 
                       String returnDepartureTime, String stopsList, String applicableDate, String remarks) {
        this.bus = bus;
        this.scheduleType = scheduleType;
        this.departureTime = departureTime;
        this.arrivalTime = arrivalTime;
        this.returnDepartureTime = returnDepartureTime;
        this.stopsList = stopsList;
        this.applicableDate = applicableDate;
        this.remarks = remarks;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Bus getBus() { return bus; }
    public void setBus(Bus bus) { this.bus = bus; }

    public Long getBusId() { return bus != null ? bus.getId() : busId; }
    public void setBusId(Long busId) { this.busId = busId; }

    public String getBusNumber() { return bus != null ? bus.getBusNumber() : null; }

    public String getRouteName() { return bus != null && bus.getRouteName() != null ? bus.getRouteName() : routeName; }
    public void setRouteName(String routeName) { this.routeName = routeName; }

    public String getScheduleType() { return scheduleType; }
    public void setScheduleType(String scheduleType) { this.scheduleType = scheduleType; }

    public String getDepartureTime() { return departureTime; }
    public void setDepartureTime(String departureTime) { this.departureTime = departureTime; }

    public String getArrivalTime() { return arrivalTime; }
    public void setArrivalTime(String arrivalTime) { this.arrivalTime = arrivalTime; }

    public String getReturnDepartureTime() { return returnDepartureTime; }
    public void setReturnDepartureTime(String returnDepartureTime) { this.returnDepartureTime = returnDepartureTime; }

    public String getStopsList() { return stopsList; }
    public void setStopsList(String stopsList) { this.stopsList = stopsList; }

    public String getStops() { return stopsList; }

    public String getApplicableDate() { return applicableDate; }
    public void setApplicableDate(String applicableDate) { this.applicableDate = applicableDate; }

    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }

    public String getNotes() { return remarks; }
}
