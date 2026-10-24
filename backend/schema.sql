-- Optional SQL script if you want to initialize the database manually
CREATE DATABASE IF NOT EXISTS college_bus_db;
USE college_bus_db;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(150) NOT NULL,
    role VARCHAR(20) NOT NULL
);

-- Buses table
CREATE TABLE IF NOT EXISTS buses (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    bus_number VARCHAR(50) NOT NULL UNIQUE,
    driver_id BIGINT,
    FOREIGN KEY (driver_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Trips table
CREATE TABLE IF NOT EXISTS trips (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    bus_id BIGINT NOT NULL,
    driver_id BIGINT NOT NULL,
    start_time DATETIME NOT NULL,
    end_time DATETIME,
    status VARCHAR(20) NOT NULL,
    FOREIGN KEY (bus_id) REFERENCES buses(id) ON DELETE CASCADE,
    FOREIGN KEY (driver_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Bus Locations table
CREATE TABLE IF NOT EXISTS bus_locations (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    bus_id BIGINT NOT NULL,
    latitude DOUBLE NOT NULL,
    longitude DOUBLE NOT NULL,
    timestamp DATETIME NOT NULL,
    FOREIGN KEY (bus_id) REFERENCES buses(id) ON DELETE CASCADE
);

-- Seed initial records (if not populated automatically by Spring Boot DataLoader)
INSERT IGNORE INTO users (id, username, password, name, role) VALUES
(1, 'student1', 'student123', 'Alex Johnson', 'STUDENT'),
(2, 'student2', 'student123', 'Priya Sharma', 'STUDENT'),
(3, 'driver1', 'driver123', 'Ramesh Kumar', 'DRIVER'),
(4, 'driver2', 'driver123', 'John Peter', 'DRIVER');

INSERT IGNORE INTO buses (id, bus_number, driver_id) VALUES
(1, '101', 3),
(2, '102', 4),
(3, '103', NULL);
