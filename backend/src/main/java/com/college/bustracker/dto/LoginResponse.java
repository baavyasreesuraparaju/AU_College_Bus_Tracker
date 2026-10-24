package com.college.bustracker.dto;

public class LoginResponse {
    private Long id;
    private String username;
    private String name;
    private String role;
    private Long selectedBusId;

    public LoginResponse() {}

    public LoginResponse(Long id, String username, String name, String role) {
        this.id = id;
        this.username = username;
        this.name = name;
        this.role = role;
    }

    public LoginResponse(Long id, String username, String name, String role, Long selectedBusId) {
        this.id = id;
        this.username = username;
        this.name = name;
        this.role = role;
        this.selectedBusId = selectedBusId;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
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
