# Faculty Management System (FMS)

A comprehensive Faculty Management System built with React, Spring Boot, and MySQL. This system provides role-based authentication and allows faculty members and HOD to manage their teaching schedules and teaching logs.

## Project Structure

```
faculty-management-system/
├── backend/                 # Spring Boot Backend
│   ├── src/
│   │   └── main/java/com/fms/
│   │       ├── entity/         # Database entities
│   │       ├── dto/            # Data Transfer Objects
│   │       ├── repository/     # JPA repositories
│   │       ├── service/        # Business logic
│   │       ├── controller/     # REST APIs
│   │       ├── security/       # JWT authentication
│   │       ├── config/         # Spring configuration
│   │       └── FacultyManagementSystemApplication.java
│   └── pom.xml
├── frontend/                # React Frontend
│   ├── src/
│   │   ├── pages/          # React pages/screens
│   │   ├── components/     # React components
│   │   ├── services/       # API service calls
│   │   ├── styles/         # CSS files
│   │   ├── App.js
│   │   ├── index.js
│   │   └── index.css
│   ├── public/
│   │   └── index.html
│   └── package.json
├── database.sql            # Database schema and sample data
└── README.md

```

## Features

### 1. Authentication System
- JWT-based secure login
- Role-based access (FACULTY, HOD)
- Secure password encryption with BCrypt

### 2. Faculty Features
- **Profile Management**: View personal information and assigned subject/class
- **Weekly Timetable**: View teaching schedule in grid format
  - Color-coded periods (Teaching-Green, Free-Gray, Lunch-Yellow)
  - Fixed lunch break (12:45 PM - 1:45 PM)
- **Free Period Calculation**:
  - Daily free periods calculation
  - Weekly free periods summary
  - Interactive date picker
- **Teaching Log Management**:
  - Add teaching logs for scheduled periods
  - Edit existing teaching logs
  - Mark periods as TAUGHT or CANCELLED
  - View all teaching history

### 3. HOD (Head of Department) Features
- **Faculty List**: View all faculty members with details
- **Faculty-wise Timetable**: View weekly schedule of selected faculty
  - Click on faculty to view their timetable
- **Teaching Logs**: Monitor all faculty teaching logs
  - Filter and view teaching records
  - Track taught/cancelled periods
- **Reports**:
  - Daily report (Total, Taught, Cancelled, Free periods)
  - Weekly report (Workload summary, Completion percentage)

### 4. Database Features
- One faculty → One subject (unique constraint)
- Lunch period not stored (calculated during display)
- Complete audit trail with timestamps
- Foreign key relationships enforced

## Technology Stack

- **Frontend**: React 18.2.0, React Router, Axios
- **Backend**: Spring Boot 3.1.5, Spring Security, Spring Data JPA
- **Database**: MySQL 8.0+
- **Authentication**: JWT (JSON Web Tokens)
- **Build**: Maven (Backend), npm (Frontend)

## Prerequisites

- **Node.js**: v14 or higher
- **Java**: JDK 17 or higher
- **Maven**: 3.8.1 or higher
- **MySQL**: 8.0 or higher

## Setup Instructions

### 1. Database Setup

1. Open MySQL client or MySQL Workbench
2. Execute the `database.sql` file to create database and tables:
   ```sql
   source /path/to/database.sql
   ```
   Or paste the entire content of `database.sql` into your MySQL client

3. Verify the database creation:
   ```sql
   USE fms_db;
   SHOW TABLES;
   ```

### 2. Backend Setup (Spring Boot)

1. Navigate to backend directory:
   ```bash
   cd backend
   ```

2. Update `application.yml` if needed:
   - Default MySQL URL: `jdbc:mysql://localhost:3306/fms_db`
   - Default username: `root`
   - Default password: `root`

3. Build the project:
   ```bash
   mvn clean install
   ```

4. Run the backend server:
   ```bash
   mvn spring-boot:run
   ```

   The backend will start on `http://localhost:8080`

### 3. Frontend Setup (React)

1. Navigate to frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

   The frontend will start on `http://localhost:3000`

## API Endpoints

### Authentication APIs
- **POST** `/api/auth/login` - User login
  ```json
  Request: { "username": "manoj", "password": "password123" }
  Response: { "token": "jwt_token", "id": 1, "username": "manoj", "role": "FACULTY", "faculty": {...} }
  ```

### Faculty APIs
- **GET** `/api/faculty/profile/{userId}` - Get faculty profile
- **GET** `/api/faculty/{facultyId}` - Get faculty details
- **GET** `/api/faculty/all` - Get all faculty (HOD only)

### Timetable APIs
- **GET** `/api/timetable/{facultyId}` - Get weekly timetable
- **GET** `/api/timetable/{facultyId}/{dayOfWeek}` - Get day-wise timetable
- **POST** `/api/timetable/add` - Add timetable entry
- **DELETE** `/api/timetable/{timetableId}` - Delete timetable entry

### Teaching Log APIs
- **POST** `/api/teaching-log/add` - Add teaching log
  ```json
  Request: {
    "facultyId": 1,
    "classId": 1,
    "date": "2024-01-15",
    "periodNumber": 1,
    "topicTaught": "Introduction to Java",
    "status": "TAUGHT"
  }
  ```

- **PUT** `/api/teaching-log/update/{logId}` - Update teaching log
  ```json
  Request: {
    "topicTaught": "Updated Topic",
    "status": "TAUGHT"
  }
  ```

- **GET** `/api/teaching-log/{facultyId}` - Get all teaching logs for faculty
- **GET** `/api/teaching-log/{facultyId}/{date}` - Get teaching logs for specific date
- **DELETE** `/api/teaching-log/{logId}` - Delete teaching log

## Demo Credentials

### Faculty User
- **Username**: manoj
- **Password**: password123

Other faculty users: suresh, narendra, prabas (same password)

### HOD User
- **Username**: hod
- **Password**: password123

## Database Schema Updates

To update MySQL connection details, edit `backend/src/main/resources/application.yml`:

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/fms_db?useSSL=false&serverTimezone=UTC
    username: root
    password: root
```

## Features by User Role

### Faculty Dashboard
- ✅ View personal profile
- ✅ View weekly timetable with lunch break
- ✅ Add/Edit/View teaching logs
- ✅ Calculate daily and weekly free periods
- ✅ Filter teaching logs by date

### HOD Dashboard
- ✅ View all faculty members
- ✅ Select faculty to view their timetable
- ✅ Monitor teaching logs
- ✅ Generate daily reports
- ✅ Generate weekly workload reports
- ✅ Track teaching completion percentage

## Security Features

- JWT token-based authentication
- BCrypt password encryption
- Role-based access control
- CORS configuration for frontend
- Secure API endpoints
- Token expiration (24 hours)

## Port Configuration

- **Backend**: http://localhost:8080/api
- **Frontend**: http://localhost:3000
- **MySQL**: localhost:3306

## Troubleshooting

### Database Connection Issues
- Ensure MySQL is running
- Check username and password in `application.yml`
- Verify database `fms_db` exists
- Check if port 3306 is accessible

### Backend Not Starting
- Check Java version (should be 17+)
- Ensure Maven is installed
- Run `mvn clean install` to rebuild
- Check logs for errors

### Frontend Not Starting
- Ensure Node.js is installed
- Delete `node_modules` and run `npm install` again
- Check if port 3000 is available
- Clear npm cache: `npm cache clean --force`

### API Connection Issues
- Verify backend is running on port 8080
- Check CORS configuration in `SecurityConfig.java`
- Verify token is sent in Authorization header

## Free Period Calculation Logic

**Daily Free Periods**:
- Total periods per day: 7 (P1-P7)
- Lunch periods (P5-P6): Not counted as free
- Free periods = Total periods - Scheduled teaching periods - Lunch periods

**Weekly Free Periods**:
- Total available periods: 25 (5 periods x 5 days, excluding lunch)
- Free periods = 25 - Scheduled teaching periods

## Lunch Break Details

- **Time**: 12:45 PM - 1:45 PM
- **Duration**: 1 hour
- **Status**: Fixed, not stored in database, displayed during timetable view
- **Calculation**: Treated as occupied period

## Development Tips

1. **Debugging Frontend**: Open browser DevTools (F12) to check network requests
2. **Debugging Backend**: Check logs in terminal where backend is running
3. **Token Storage**: JWT token is stored in localStorage as `token`
4. **API Testing**: Use Postman to test API endpoints

## Future Enhancements

- Email notifications
- Attendance tracking
- Attendance reports
- Leave management
- Student feedback system
- Advanced analytics and charts

## File Size Limits

- Maximum file upload: 10MB
- Request size limit: 10MB

## Session Management

- JWT token expires in 24 hours
- Automatic logout on token expiration
- Refresh token mechanism can be added

## Support and Contribution

For issues and questions, please refer to the codebase structure and comments within files.

## License

This project is provided as-is for educational purposes.

---

**Happy Teaching!** 📚✨
