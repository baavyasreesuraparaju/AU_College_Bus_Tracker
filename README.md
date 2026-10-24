# 🚌 AU College Bus Live Tracking Portal (Anurag University)

A comprehensive real-time college bus tracking and transit operations management system tailored for **Anurag University (AU)**.

Built with a **Spring Boot 3 + MySQL** backend and a modern **React (Vite) + Leaflet** interactive frontend.

---

## 🌟 Key Features

### 🎓 1. Student Portal
- **Live GPS Tracking & Interactive Map**: Visualizes the designated route, 6 designated pickup stops, and the live moving bus location using OpenStreetMap & Leaflet.
- **Estimated Arrival Time (ETA) & Distance**: Automatically calculates driving distance, speed, and ETA to the student's designated stop.
- **Targeted Announcements & Delay Notices**:
  - Only students registered to a particular bus receive notifications specifically intended for their bus.
  - Delay notifications automatically disappear after 2 hours.
- **Holiday & College Event Status**: Live status banner alerts students if bus service is operating normally, on a special fest schedule, or suspended for college holidays.
- **Driver Profile**: Direct access to assigned driver name, phone number, and bus registration.

### 🧑‍✈️ 2. Driver Portal
- **One-Click Live GPS Sharing**: Continuously broadcasts real-time device geolocation (latitude, longitude, speed, heading) to the backend server.
- **Designated Route Stops Timeline**: Displays all 6 designated route stops with visual progress indicators.
- **Delay Incident Reporting**: Drivers can submit delay reports from the road (specifying reason, expected delay duration, and revised ETA).
- **Service Suspension Guard**: Automatically disables trip activation if college bus services are suspended for a holiday.

### 🛡️ 3. Transport Admin Dashboard
- **Live Fleet Overview**: Status cards showing active trips, delayed buses, total registered students, and drivers.
- **Driver Delay Management with Review & Broadcast**:
  - Incoming driver delay reports stay `PENDING` for administrative review.
  - Delay notices are **only broadcasted to affected students once the Admin reviews, confirms, and clicks "Review & Broadcast"**.
- **Bus Fleet & Driver Assignment**:
  - Bus #101 assigned to driver **MuthuRaj** (Uppal ➔ AU route)
  - Bus #103 assigned to driver **Seenu** (Secunderabad ➔ AU route)
  - Bus #102 assigned to driver **Ramesh** (ECIL ➔ AU route)
- **Student Bus Allocations**: Search and manage registered students and their designated bus allocations.
- **Holiday Almanac & Event Schedule**:
  - Add official college holidays (e.g. Sankranti Vacation, Summer Break) with automatic service suspension notices.
  - Schedule college technical/cultural symposiums (e.g. Annual Tech Fest) with customized special bus departure timings.
- **Targeted Broadcast Announcements**: Compose notices targeted to *All Students*, *Specific Bus Only*, or *Specific Route*.

---

## 🛠️ Technology Stack

- **Backend**: Java 21, Spring Boot 3, Spring Data JPA, Hibernate, MySQL, Maven
- **Frontend**: React 19, Vite, Leaflet, OpenStreetMap, Vanilla CSS (Glassmorphism & responsive cards)
- **Database**: MySQL (`college_bus_db`)

---

## 🚀 Getting Started

### 1. Database Setup
Create the MySQL database:
```sql
CREATE DATABASE college_bus_db;
```
Configure your credentials in `backend/src/main/resources/application.properties`:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/college_bus_db?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true
spring.datasource.username=root
spring.datasource.password=root
```

### 2. Backend Setup
Navigate to the `backend/` folder and run using Maven or Spring Tools Suite (Eclipse):
```bash
cd backend
mvn clean spring-boot:run
```
*The Spring Boot API starts on `http://localhost:8080`.*

### 3. Frontend Setup
Navigate to the `frontend/` folder and run:
```bash
cd frontend
npm install
npm run dev
```
*The React application opens on `http://localhost:5173`.*

---

## 👥 Demo Login Credentials

| Role | Username | Password | Notes |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin` | `admin123` | Full Fleet & Transport Operations Access |
| **Driver 1** | `driver1` | `driver123` | MuthuRaj — Assigned to Bus 101 |
| **Driver 2** | `driver2` | `driver123` | Seenu — Assigned to Bus 103 |
| **Driver 3** | `driver3` | `driver123` | Ramesh — Assigned to Bus 102 |
| **Student (Bus 102)**| `alex` | `student123` | Assigned to Bus 102 |
| **Student (Bus 103)**| `priya` | `student123` | Assigned to Bus 103 |

---

## 📄 License
This project is developed for educational and transit management demonstration purposes for Anurag University (AU).
