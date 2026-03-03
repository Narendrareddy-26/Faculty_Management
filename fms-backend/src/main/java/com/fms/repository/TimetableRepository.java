package com.fms.repository;

import com.fms.entity.Timetable;
import com.fms.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TimetableRepository extends JpaRepository<Timetable, Long> {
    List<Timetable> findByFacultyOrderByDayOfWeekAscPeriodNumberAsc(User faculty);
    List<Timetable> findByFacultyIdOrderByDayOfWeekAscPeriodNumberAsc(Long facultyId);
    List<Timetable> findByFacultyIdAndDayOfWeek(Long facultyId, Timetable.DayOfWeek dayOfWeek);
    List<Timetable> findByFacultyIdAndPeriodType(Long facultyId, Timetable.PeriodType periodType);
}
