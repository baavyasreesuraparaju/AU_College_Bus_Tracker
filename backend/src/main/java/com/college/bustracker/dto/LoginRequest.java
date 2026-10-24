package com.college.bustracker.dto;

public class LoginRequest {
    private String username;
    private String password;
    private String role;
    private Long selectedBusId;

    public LoginRequest() {}

    public LoginRequest(String username, String password, String role, Long selectedBusId) {
        this.username = username;
        this.password = password;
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
