# Faculty Management System (FMS)

## Tech Stack
- **Frontend**: React 18, React Router, Axios
- **Backend**: Spring Boot 3.2, Spring Security, JWT
- **Database**: MySQL 8+

## Prerequisites
- Java 17+
- Node.js 18+
- MySQL 8+
- Maven 3.8+

---

## Step 1: Database Setup

Open MySQL Workbench or MySQL CLI and run:

```sql
CREATE DATABASE IF NOT EXISTS faculty_management_db;
```

Or simply run the schema file:
```bash
mysql -u root -p < fms-backend/src/main/resources/schema.sql
```

**Update DB credentials** in `fms-backend/src/main/resources/application.properties`:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/faculty_management_db?...
spring.datasource.username=root
spring.datasource.password=YOUR_PASSWORD
```

---

## Step 2: Backend Setup (IntelliJ IDEA)

1. Open IntelliJ IDEA → **File → Open** → select `fms-backend` folder
2. Wait for Maven to download dependencies (bottom progress bar)
3. Open `src/main/java/com/fms/FacultyManagementSystemApplication.java`
4. Click the ▶️ **Run** button (or press `Shift+F10`)
5. Backend starts at: **http://localhost:8080**

> ℹ️ On first run, Spring Boot will automatically create tables and insert sample data.

---

## Step 3: Frontend Setup (VS Code)

1. Open VS Code → **File → Open Folder** → select `fms-frontend`
2. Open the terminal (`Ctrl+~`)
3. Run:
```bash
npm install
npm start
```
4. Browser opens at: **http://localhost:3000**

---

## Default Login Credentials

| Role    | Username  | Password    |
|---------|-----------|-------------|
| HOD     | `hod`     | `hod123`    |
| Faculty | `faculty1`| `faculty123`|
| Faculty | `faculty2`| `faculty123`|
| Faculty | `faculty3`| `faculty123`|

---

## Features

### Faculty Dashboard
- 📊 Overview with today's schedule, assigned subject, free periods
- 📅 Weekly timetable (Mon–Fri) with colour-coded periods
- ☕ Free period identification (daily & weekly)
- 📓 Teaching log management (add/update per period)
- Fixed lunch break (12:45–1:45 PM) shown in all timetables

### HOD Dashboard
- 👨‍🏫 Full faculty CRUD management
- 📚 Subject assignments view
- 📅 All faculty timetables in one view
- 📓 Teaching log monitoring by faculty
- 📈 Daily & weekly report generation

---

## API Endpoints

### Auth
| Method | URL | Description |
|--------|-----|-------------|
| POST | /api/auth/login | Login (returns JWT) |

### Faculty (JWT required)
| Method | URL | Description |
|--------|-----|-------------|
| GET | /api/faculty/timetable | Get own timetable |
| GET | /api/faculty/free-periods | Get free periods |
| GET | /api/faculty/logs | Get all teaching logs |
| GET | /api/faculty/logs/date?date= | Logs by date |
| GET | /api/faculty/logs/week?startDate=&endDate= | Logs by week |
| POST | /api/faculty/logs | Add teaching log |
| PUT | /api/faculty/logs/{id} | Update teaching log |

### HOD (JWT + HOD role required)
| Method | URL | Description |
|--------|-----|-------------|
| GET | /api/hod/faculties | All faculty list |
| POST | /api/hod/faculties | Create faculty |
| PUT | /api/hod/faculties/{id} | Update faculty |
| DELETE | /api/hod/faculties/{id} | Deactivate faculty |
| GET | /api/hod/subjects | All subjects |
| GET | /api/hod/timetable | All timetables |
| GET | /api/hod/timetable/faculty/{id} | Faculty timetable |
| GET | /api/hod/logs/faculty/{id} | Faculty logs |
| GET | /api/hod/reports/daily?date= | Daily report |
| GET | /api/hod/reports/weekly?startDate=&endDate= | Weekly report |

---

## Architecture

```
fms-backend/
├── src/main/java/com/fms/
│   ├── config/        # SecurityConfig, DataInitializer
│   ├── controller/    # AuthController, FacultyController, HodController
│   ├── dto/           # Request/Response DTOs
│   ├── entity/        # JPA Entities (User, Subject, Timetable, TeachingLog)
│   ├── repository/    # Spring Data JPA Repositories
│   ├── security/      # JWT Filter, UserDetailsService
│   └── service/       # Business Logic Services

fms-frontend/
├── src/
│   ├── context/       # AuthContext (React Context)
│   ├── pages/         # LoginPage, FacultyDashboard, HodDashboard
│   ├── components/    # Sidebar
│   ├── services/      # api.js (Axios)
│   └── index.css      # Global styles
```

---

## Timetable Period Schedule

| Period | Start  | End    | Type   |
|--------|--------|--------|--------|
| 1      | 08:45  | 09:45  | —      |
| 2      | 09:45  | 10:45  | —      |
| 3      | 10:45  | 11:45  | —      |
| 4      | 11:45  | 12:45  | —      |
| LUNCH  | 12:45  | 13:45  | **Fixed Lunch Break** |
| 5      | 13:45  | 14:45  | —      |
| 6      | 14:45  | 15:45  | —      |
| 7      | 15:45  | 16:45  | —      |

> Each period is assigned as either TEACHING, FREE, or LUNCH. Each faculty is assigned exactly one subject.
