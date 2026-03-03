package com.fms.repository;

import com.fms.entity.TeachingLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface TeachingLogRepository extends JpaRepository<TeachingLog, Long> {
    List<TeachingLog> findByFacultyIdOrderByDateDesc(Long facultyId);
    List<TeachingLog> findByFacultyIdAndDate(Long facultyId, LocalDate date);
    List<TeachingLog> findByFacultyIdAndDateBetween(Long facultyId, LocalDate startDate, LocalDate endDate);
    Optional<TeachingLog> findByFacultyIdAndTimetableIdAndDate(Long facultyId, Long timetableId, LocalDate date);

    @Query("SELECT tl FROM TeachingLog tl WHERE tl.date = :date ORDER BY tl.faculty.fullName ASC")
    List<TeachingLog> findByDate(@Param("date") LocalDate date);

    @Query("SELECT tl FROM TeachingLog tl WHERE tl.date BETWEEN :startDate AND :endDate ORDER BY tl.date DESC")
    List<TeachingLog> findByDateRange(@Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);
}
