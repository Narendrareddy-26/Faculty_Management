package com.fms.service;

import com.fms.dto.TeachingLogDto;
import com.fms.entity.Subject;
import com.fms.entity.TeachingLog;
import com.fms.entity.Timetable;
import com.fms.entity.User;
import com.fms.repository.SubjectRepository;
import com.fms.repository.TeachingLogRepository;
import com.fms.repository.TimetableRepository;
import com.fms.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TeachingLogService {

    private final TeachingLogRepository teachingLogRepository;
    private final UserRepository userRepository;
    private final TimetableRepository timetableRepository;
    private final SubjectRepository subjectRepository;

    public TeachingLogDto.TeachingLogResponse createLog(Long facultyId, TeachingLogDto.TeachingLogRequest request) {
        User faculty = userRepository.findById(facultyId)
                .orElseThrow(() -> new RuntimeException("Faculty not found"));
        Timetable timetable = timetableRepository.findById(request.getTimetableId())
                .orElseThrow(() -> new RuntimeException("Timetable entry not found"));
        Subject subject = null;
        if (request.getSubjectId() != null) {
            subject = subjectRepository.findById(request.getSubjectId()).orElse(null);
        }

        LocalDate date = LocalDate.parse(request.getDate());

        Optional<TeachingLog> existing = teachingLogRepository
                .findByFacultyIdAndTimetableIdAndDate(facultyId, request.getTimetableId(), date);
        if (existing.isPresent()) {
            throw new RuntimeException("Log already exists for this period on this date");
        }

        TeachingLog log = new TeachingLog();
        log.setFaculty(faculty);
        log.setTimetable(timetable);
        log.setSubject(subject);
        log.setDate(date);
        log.setTopicCovered(request.getTopicCovered());
        log.setRemarks(request.getRemarks());
        log.setAttendanceStatus(TeachingLog.AttendanceStatus.valueOf(request.getAttendanceStatus()));
        log.setStudentsPresent(request.getStudentsPresent());
        return mapToResponse(teachingLogRepository.save(log));
    }

    public TeachingLogDto.TeachingLogResponse updateLog(Long logId, Long facultyId, TeachingLogDto.TeachingLogRequest request) {
        TeachingLog log = teachingLogRepository.findById(logId)
                .orElseThrow(() -> new RuntimeException("Log not found"));
        if (!log.getFaculty().getId().equals(facultyId)) {
            throw new RuntimeException("Unauthorized to update this log");
        }
        log.setTopicCovered(request.getTopicCovered());
        log.setRemarks(request.getRemarks());
        log.setAttendanceStatus(TeachingLog.AttendanceStatus.valueOf(request.getAttendanceStatus()));
        log.setStudentsPresent(request.getStudentsPresent());
        return mapToResponse(teachingLogRepository.save(log));
    }

    public List<TeachingLogDto.TeachingLogResponse> getLogsByFaculty(Long facultyId) {
        return teachingLogRepository.findByFacultyIdOrderByDateDesc(facultyId)
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    public List<TeachingLogDto.TeachingLogResponse> getLogsByFacultyAndDate(Long facultyId, LocalDate date) {
        return teachingLogRepository.findByFacultyIdAndDate(facultyId, date)
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    public List<TeachingLogDto.TeachingLogResponse> getLogsByFacultyAndDateRange(Long facultyId, LocalDate start, LocalDate end) {
        return teachingLogRepository.findByFacultyIdAndDateBetween(facultyId, start, end)
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    public List<TeachingLogDto.TeachingLogResponse> getDailyReport(LocalDate date) {
        return teachingLogRepository.findByDate(date)
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    public List<TeachingLogDto.TeachingLogResponse> getWeeklyReport(LocalDate startDate, LocalDate endDate) {
        return teachingLogRepository.findByDateRange(startDate, endDate)
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    private TeachingLogDto.TeachingLogResponse mapToResponse(TeachingLog log) {
        TeachingLogDto.TeachingLogResponse r = new TeachingLogDto.TeachingLogResponse();
        r.setId(log.getId());
        r.setFacultyId(log.getFaculty().getId());
        r.setFacultyName(log.getFaculty().getFullName());
        r.setTimetableId(log.getTimetable().getId());
        r.setDayOfWeek(log.getTimetable().getDayOfWeek().name());
        r.setStartTime(log.getTimetable().getStartTime());
        r.setEndTime(log.getTimetable().getEndTime());
        r.setPeriodNumber(log.getTimetable().getPeriodNumber());
        r.setSubjectId(log.getSubject() != null ? log.getSubject().getId() : null);
        r.setSubjectName(log.getSubject() != null ? log.getSubject().getSubjectName() : null);
        r.setSubjectCode(log.getSubject() != null ? log.getSubject().getSubjectCode() : null);
        r.setDate(log.getDate());
        r.setTopicCovered(log.getTopicCovered());
        r.setRemarks(log.getRemarks());
        r.setAttendanceStatus(log.getAttendanceStatus().name());
        r.setStudentsPresent(log.getStudentsPresent());
        r.setCreatedAt(log.getCreatedAt());
        r.setUpdatedAt(log.getUpdatedAt());
        return r;
    }
}
