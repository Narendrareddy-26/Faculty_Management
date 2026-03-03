-- ================================================
-- Faculty Management System - MySQL Schema
-- ================================================
-- Run this script in MySQL Workbench or CLI:
-- mysql -u root -p < schema.sql
-- ================================================

CREATE DATABASE IF NOT EXISTS faculty_management_db;
USE faculty_management_db;

-- ================================================
-- Table: users (Faculty & HOD)
-- ================================================
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    role ENUM('FACULTY', 'HOD') NOT NULL DEFAULT 'FACULTY',
    department VARCHAR(100) NOT NULL,
    phone_number VARCHAR(20),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT chk_role CHECK (role IN ('FACULTY', 'HOD'))
);

-- ================================================
-- Table: subjects
-- ================================================
CREATE TABLE IF NOT EXISTS subjects (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    subject_code VARCHAR(20) NOT NULL,
    subject_name VARCHAR(150) NOT NULL,
    department VARCHAR(100) NOT NULL,
    semester INT NOT NULL DEFAULT 1,
    faculty_id BIGINT UNIQUE,
    CONSTRAINT fk_subject_faculty FOREIGN KEY (faculty_id) REFERENCES users(id) ON DELETE SET NULL
);

-- ================================================
-- Table: timetable
-- ================================================
CREATE TABLE IF NOT EXISTS timetable (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    faculty_id BIGINT NOT NULL,
    subject_id BIGINT,
    day_of_week ENUM('MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY') NOT NULL,
    start_time VARCHAR(10) NOT NULL,
    end_time VARCHAR(10) NOT NULL,
    period_number INT NOT NULL DEFAULT 0,
    period_type ENUM('TEACHING','FREE','LUNCH') NOT NULL DEFAULT 'FREE',
    classroom VARCHAR(50),
    CONSTRAINT fk_timetable_faculty FOREIGN KEY (faculty_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_timetable_subject FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE SET NULL
);

-- ================================================
-- Table: teaching_logs
-- ================================================
CREATE TABLE IF NOT EXISTS teaching_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    faculty_id BIGINT NOT NULL,
    timetable_id BIGINT NOT NULL,
    subject_id BIGINT,
    date DATE NOT NULL,
    topic_covered VARCHAR(500) NOT NULL,
    remarks TEXT,
    attendance_status ENUM('CONDUCTED','CANCELLED','SUBSTITUTED') NOT NULL DEFAULT 'CONDUCTED',
    students_present INT NOT NULL DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_log_faculty FOREIGN KEY (faculty_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_log_timetable FOREIGN KEY (timetable_id) REFERENCES timetable(id) ON DELETE CASCADE,
    CONSTRAINT fk_log_subject FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE SET NULL,
    CONSTRAINT uq_faculty_period_date UNIQUE (faculty_id, timetable_id, date)
);

-- ================================================
-- Indexes for Performance
-- ================================================
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_active ON users(active);
CREATE INDEX idx_timetable_faculty ON timetable(faculty_id);
CREATE INDEX idx_timetable_day ON timetable(day_of_week);
CREATE INDEX idx_timetable_type ON timetable(period_type);
CREATE INDEX idx_logs_faculty ON teaching_logs(faculty_id);
CREATE INDEX idx_logs_date ON teaching_logs(date);
CREATE INDEX idx_logs_faculty_date ON teaching_logs(faculty_id, date);

-- ================================================
-- Note: Sample data will be auto-inserted by
-- Spring Boot DataInitializer on first run.
-- Default credentials:
--   HOD:      hod / hod123
--   Faculty1: faculty1 / faculty123
--   Faculty2: faculty2 / faculty123
--   Faculty3: faculty3 / faculty123
-- ================================================
