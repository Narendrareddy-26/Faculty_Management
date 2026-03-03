package com.fms.service;

import com.fms.dto.TimetableDto;
import com.fms.entity.Subject;
import com.fms.entity.Timetable;
import com.fms.entity.User;
import com.fms.repository.SubjectRepository;
import com.fms.repository.TimetableRepository;
import com.fms.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TimetableService {

    private final TimetableRepository timetableRepository;
    private final UserRepository userRepository;
    private final SubjectRepository subjectRepository;

    public TimetableDto.TimetableResponse createEntry(TimetableDto.TimetableRequest request) {
        User faculty = userRepository.findById(request.getFacultyId())
                .orElseThrow(() -> new RuntimeException("Faculty not found"));

        Subject subject = null;
        if (request.getSubjectId() != null) {
            subject = subjectRepository.findById(request.getSubjectId()).orElse(null);
        }

        Timetable tt = new Timetable();
        tt.setFaculty(faculty);
        tt.setSubject(subject);
        tt.setDayOfWeek(Timetable.DayOfWeek.valueOf(request.getDayOfWeek()));
        tt.setStartTime(request.getStartTime());
        tt.setEndTime(request.getEndTime());
        tt.setPeriodNumber(request.getPeriodNumber());
        tt.setPeriodType(Timetable.PeriodType.valueOf(request.getPeriodType()));
        tt.setClassroom(request.getClassroom());
        return mapToResponse(timetableRepository.save(tt));
    }

    public List<TimetableDto.TimetableResponse> getTimetableForFaculty(Long facultyId) {
        return timetableRepository.findByFacultyIdOrderByDayOfWeekAscPeriodNumberAsc(facultyId)
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    public List<TimetableDto.TimetableResponse> getAllTimetables() {
        return timetableRepository.findAll().stream()
                .map(this::mapToResponse).collect(Collectors.toList());
    }

    public List<TimetableDto.TimetableResponse> getFreePeriods(Long facultyId) {
        return timetableRepository.findByFacultyIdAndPeriodType(facultyId, Timetable.PeriodType.FREE)
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    public TimetableDto.TimetableResponse updateEntry(Long id, TimetableDto.TimetableRequest request) {
        Timetable tt = timetableRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Timetable entry not found"));
        Subject subject = null;
        if (request.getSubjectId() != null) {
            subject = subjectRepository.findById(request.getSubjectId()).orElse(null);
        }
        tt.setSubject(subject);
        tt.setDayOfWeek(Timetable.DayOfWeek.valueOf(request.getDayOfWeek()));
        tt.setStartTime(request.getStartTime());
        tt.setEndTime(request.getEndTime());
        tt.setPeriodNumber(request.getPeriodNumber());
        tt.setPeriodType(Timetable.PeriodType.valueOf(request.getPeriodType()));
        tt.setClassroom(request.getClassroom());
        return mapToResponse(timetableRepository.save(tt));
    }

    public void deleteEntry(Long id) {
        timetableRepository.deleteById(id);
    }

    private TimetableDto.TimetableResponse mapToResponse(Timetable tt) {
        TimetableDto.TimetableResponse r = new TimetableDto.TimetableResponse();
        r.setId(tt.getId());
        r.setFacultyId(tt.getFaculty().getId());
        r.setFacultyName(tt.getFaculty().getFullName());
        r.setSubjectId(tt.getSubject() != null ? tt.getSubject().getId() : null);
        r.setSubjectName(tt.getSubject() != null ? tt.getSubject().getSubjectName() : null);
        r.setSubjectCode(tt.getSubject() != null ? tt.getSubject().getSubjectCode() : null);
        r.setDayOfWeek(tt.getDayOfWeek().name());
        r.setStartTime(tt.getStartTime());
        r.setEndTime(tt.getEndTime());
        r.setPeriodNumber(tt.getPeriodNumber());
        r.setPeriodType(tt.getPeriodType().name());
        r.setClassroom(tt.getClassroom());
        return r;
    }
}
