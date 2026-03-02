package com.fms.repository;

import com.fms.entity.Timetable;
import com.fms.entity.Timetable.DayOfWeek;
import com.fms.entity.Faculty;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TimetableRepository extends JpaRepository<Timetable, Long> {
    List<Timetable> findByFacultyOrderByDayOfWeekAscPeriodNumberAsc(Faculty faculty);
    List<Timetable> findByFacultyAndDayOfWeek(Faculty faculty, DayOfWeek dayOfWeek);
    Optional<Timetable> findByFacultyAndDayOfWeekAndPeriodNumber(Faculty faculty, DayOfWeek dayOfWeek, Integer periodNumber);
}
