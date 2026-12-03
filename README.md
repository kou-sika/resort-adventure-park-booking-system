# Resort & Adventure Park Booking System

A full-stack web application where guests can book rooms, adventure park tickets, dinner and event halls, and get a QR pass for entry. Admins manage everything from a dashboard and check guests in by scanning QR codes.

## Features

**Guest**
- Register / log in
- Book rooms, adventure park tickets, dinner and event halls
- Online payment (demo / simulated gateway)
- QR pass for every booking

**Admin**
- Dashboard overview
- View and manage all bookings
- QR scanner for check-in

## Tech Stack

| Layer     | Technology                         |
|-----------|------------------------------------|
| Frontend  | React.js (Vite), Axios, React Router |
| Backend   | Java, Spring Boot, Spring Security |
| Database  | MySQL                              |
| Auth      | Token-based login, BCrypt passwords, USER / ADMIN roles |

## Project Structure

```
backend/    Spring Boot REST API
frontend/   React + Vite app
```

## How to Run

### 1. Database
```sql
CREATE DATABASE resort_db;
```

### 2. Backend
1. Open `backend/src/main/resources/application.properties`
2. Set your MySQL username and password:
   ```properties
   spring.datasource.url=jdbc:mysql://localhost:3306/resort_db
   spring.datasource.username=YOUR_DB_USERNAME
   spring.datasource.password=YOUR_DB_PASSWORD
   ```
3. Run the Spring Boot application (it starts on `http://localhost:8080`)

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`

The API address is set in `frontend/.env`:
```
VITE_API_URL=http://localhost:8080/api
```

## Admin Access

An admin account is created by the backend on first run. See the backend seeder class for the setup, and change the default password after your first login.

## Author

Kousika J
GitHub: [kou-sika](https://github.com/kou-sika)
