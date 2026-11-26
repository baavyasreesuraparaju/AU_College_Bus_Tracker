package com.college.bustracker.dto;

import com.fasterxml.jackson.annotation.JsonAlias;

public class UserDTO {
    private Long id;
    private String username;
    private String password;
    private String name;
    private String role;
    @JsonAlias("busId")
    private Long selectedBusId;
    private String selectedBusNumber;
    private String phoneNumber;
    private String rollNumber;
    private String assignedRoute;

    public UserDTO() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public Long getSelectedBusId() { return selectedBusId; }
    public void setSelectedBusId(Long selectedBusId) { this.selectedBusId = selectedBusId; }

    public String getSelectedBusNumber() { return selectedBusNumber; }
    public void setSelectedBusNumber(String selectedBusNumber) { this.selectedBusNumber = selectedBusNumber; }

    public String getPhoneNumber() { return phoneNumber; }
    public void setPhoneNumber(String phoneNumber) { this.phoneNumber = phoneNumber; }

    public String getRollNumber() { return rollNumber; }
    public void setRollNumber(String rollNumber) { this.rollNumber = rollNumber; }

    public String getAssignedRoute() { return assignedRoute; }
    public void setAssignedRoute(String assignedRoute) { this.assignedRoute = assignedRoute; }
}
