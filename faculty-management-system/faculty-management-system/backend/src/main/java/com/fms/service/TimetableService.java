package com.fms.service;

import com.fms.dto.TimetableDTO;
import com.fms.entity.Faculty;
import com.fms.entity.Timetable;
import com.fms.entity.Timetable.DayOfWeek;
import com.fms.repository.TimetableRepository;
import com.fms.repository.FacultyRepository;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@AllArgsConstructor
public class TimetableService {

    private final TimetableRepository timetableRepository;
    private final FacultyRepository facultyRepository;

    public List<TimetableDTO> getTimetableByFaculty(Long facultyId) {
        Faculty faculty = facultyRepository.findById(facultyId)
                .orElseThrow(() -> new RuntimeException("Faculty not found"));

        List<Timetable> timetables = timetableRepository.findByFacultyOrderByDayOfWeekAscPeriodNumberAsc(faculty);
        return timetables.stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    public List<TimetableDTO> getTimetableByFacultyAndDay(Long facultyId, String dayOfWeek) {
        Faculty faculty = facultyRepository.findById(facultyId)
                .orElseThrow(() -> new RuntimeException("Faculty not found"));

        DayOfWeek day = DayOfWeek.valueOf(dayOfWeek.toUpperCase());
        List<Timetable> timetables = timetableRepository.findByFacultyAndDayOfWeek(faculty, day);
        return timetables.stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    public void addTimetable(Long facultyId, String dayOfWeek, Integer periodNumber, Long classId) throws Exception {
        Faculty faculty = facultyRepository.findById(facultyId)
                .orElseThrow(() -> new Exception("Faculty not found"));

        DayOfWeek day = DayOfWeek.valueOf(dayOfWeek.toUpperCase());

        Timetable timetable = new Timetable();
        timetable.setFaculty(faculty);
        timetable.setDayOfWeek(day);
        timetable.setPeriodNumber(periodNumber);
        timetable.setIsLunch(false);

        timetableRepository.save(timetable);
    }

    public void deleteTimetable(Long timetableId) throws Exception {
        Timetable timetable = timetableRepository.findById(timetableId)
                .orElseThrow(() -> new Exception("Timetable not found"));
        timetableRepository.delete(timetable);
    }

    private TimetableDTO mapToDTO(Timetable timetable) {
        TimetableDTO dto = new TimetableDTO();
        dto.setId(timetable.getId());
        dto.setDayOfWeek(timetable.getDayOfWeek().toString());
        dto.setPeriodNumber(timetable.getPeriodNumber());
        dto.setIsLunch(timetable.getIsLunch());

        if (timetable.getAssignedClass() != null) {
            com.fms.dto.ClassDTO classDTO = new com.fms.dto.ClassDTO();
            classDTO.setId(timetable.getAssignedClass().getId());
            classDTO.setClassName(timetable.getAssignedClass().getClassName());
            classDTO.setSection(timetable.getAssignedClass().getSection());
            classDTO.setDepartment(timetable.getAssignedClass().getDepartment());
            dto.setAssignedClass(classDTO);
        }

        return dto;
    }
}
