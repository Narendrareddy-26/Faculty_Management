package com.fms.service;

import com.fms.dto.TeachingLogDTO;
import com.fms.entity.Faculty;
import com.fms.entity.TeachingLog;
import com.fms.entity.Class;
import com.fms.repository.TeachingLogRepository;
import com.fms.repository.FacultyRepository;
import com.fms.repository.ClassRepository;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

@Service
@AllArgsConstructor
public class TeachingLogService {

    private final TeachingLogRepository teachingLogRepository;
    private final FacultyRepository facultyRepository;
    private final ClassRepository classRepository;

    public TeachingLogDTO addTeachingLog(Long facultyId, Long classId, LocalDate date, Integer periodNumber, String topicTaught, String status) throws Exception {
        Faculty faculty = facultyRepository.findById(facultyId)
                .orElseThrow(() -> new Exception("Faculty not found"));

        Class assignedClass = classRepository.findById(classId)
                .orElseThrow(() -> new Exception("Class not found"));

        TeachingLog log = new TeachingLog();
        log.setFaculty(faculty);
        log.setAssignedClass(assignedClass);
        log.setDate(date);
        log.setPeriodNumber(periodNumber);
        log.setTopicTaught(topicTaught);
        log.setStatus(TeachingLog.Status.valueOf(status.toUpperCase()));

        TeachingLog savedLog = teachingLogRepository.save(log);
        return mapToDTO(savedLog);
    }

    public TeachingLogDTO updateTeachingLog(Long logId, String topicTaught, String status) throws Exception {
        TeachingLog log = teachingLogRepository.findById(logId)
                .orElseThrow(() -> new Exception("Teaching log not found"));

        log.setTopicTaught(topicTaught);
        log.setStatus(TeachingLog.Status.valueOf(status.toUpperCase()));

        TeachingLog updatedLog = teachingLogRepository.save(log);
        return mapToDTO(updatedLog);
    }

    public List<TeachingLogDTO> getTeachingLogsByFaculty(Long facultyId) {
        Faculty faculty = facultyRepository.findById(facultyId)
                .orElseThrow(() -> new RuntimeException("Faculty not found"));

        List<TeachingLog> logs = teachingLogRepository.findByFacultyOrderByDateDescPeriodNumberDesc(faculty);
        return logs.stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    public List<TeachingLogDTO> getTeachingLogsByFacultyAndDate(Long facultyId, LocalDate date) {
        Faculty faculty = facultyRepository.findById(facultyId)
                .orElseThrow(() -> new RuntimeException("Faculty not found"));

        List<TeachingLog> logs = teachingLogRepository.findByFacultyAndDate(faculty, date);
        return logs.stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    public void deleteTeachingLog(Long logId) throws Exception {
        TeachingLog log = teachingLogRepository.findById(logId)
                .orElseThrow(() -> new Exception("Teaching log not found"));
        teachingLogRepository.delete(log);
    }

    private TeachingLogDTO mapToDTO(TeachingLog log) {
        TeachingLogDTO dto = new TeachingLogDTO();
        dto.setId(log.getId());
        dto.setFacultyId(log.getFaculty().getId());
        dto.setClassId(log.getAssignedClass().getId());
        dto.setDate(log.getDate());
        dto.setPeriodNumber(log.getPeriodNumber());
        dto.setTopicTaught(log.getTopicTaught());
        dto.setStatus(log.getStatus().toString());
        dto.setCreatedAt(log.getCreatedAt().format(DateTimeFormatter.ISO_DATE_TIME));
        dto.setUpdatedAt(log.getUpdatedAt().format(DateTimeFormatter.ISO_DATE_TIME));
        return dto;
    }
}
