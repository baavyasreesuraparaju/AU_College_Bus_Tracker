package com.college.bustracker.dto;

public class RegisterRequest {
    private String username;
    private String password;
    private String name;
    private String role; // "STUDENT"
    private Long selectedBusId;

    public RegisterRequest() {}

    public RegisterRequest(String username, String password, String name, String role, Long selectedBusId) {
        this.username = username;
        this.password = password;
        this.name = name;
        this.role = role;
        this.selectedBusId = selectedBusId;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public Long getSelectedBusId() {
        return selectedBusId;
    }

    public void setSelectedBusId(Long selectedBusId) {
        this.selectedBusId = selectedBusId;
    }
}
