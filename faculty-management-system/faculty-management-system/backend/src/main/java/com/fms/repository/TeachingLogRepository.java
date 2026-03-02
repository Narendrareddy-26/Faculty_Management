package com.fms.repository;

import com.fms.entity.TeachingLog;
import com.fms.entity.Faculty;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface TeachingLogRepository extends JpaRepository<TeachingLog, Long> {
    List<TeachingLog> findByFacultyOrderByDateDescPeriodNumberDesc(Faculty faculty);
    List<TeachingLog> findByFacultyAndDate(Faculty faculty, LocalDate date);
    List<TeachingLog> findByFacultyAndDateBetween(Faculty faculty, LocalDate startDate, LocalDate endDate);
    Optional<TeachingLog> findByFacultyAndDateAndPeriodNumber(Faculty faculty, LocalDate date, Integer periodNumber);
}
