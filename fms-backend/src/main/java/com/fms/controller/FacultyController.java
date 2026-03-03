package com.fms.controller;

import com.fms.dto.TeachingLogDto;
import com.fms.dto.TimetableDto;
import com.fms.repository.UserRepository;
import com.fms.service.TeachingLogService;
import com.fms.service.TimetableService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/faculty")
@RequiredArgsConstructor
public class FacultyController {

    private final TimetableService timetableService;
    private final TeachingLogService teachingLogService;
    private final UserRepository userRepository;

    @GetMapping("/timetable")
    public ResponseEntity<List<TimetableDto.TimetableResponse>> getMyTimetable(
            @AuthenticationPrincipal UserDetails userDetails) {
        Long facultyId = getFacultyId(userDetails);
        return ResponseEntity.ok(timetableService.getTimetableForFaculty(facultyId));
    }

    @GetMapping("/free-periods")
    public ResponseEntity<List<TimetableDto.TimetableResponse>> getFreePeriods(
            @AuthenticationPrincipal UserDetails userDetails) {
        Long facultyId = getFacultyId(userDetails);
        return ResponseEntity.ok(timetableService.getFreePeriods(facultyId));
    }

    @GetMapping("/logs")
    public ResponseEntity<List<TeachingLogDto.TeachingLogResponse>> getMyLogs(
            @AuthenticationPrincipal UserDetails userDetails) {
        Long facultyId = getFacultyId(userDetails);
        return ResponseEntity.ok(teachingLogService.getLogsByFaculty(facultyId));
    }

    @GetMapping("/logs/date")
    public ResponseEntity<List<TeachingLogDto.TeachingLogResponse>> getLogsByDate(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        Long facultyId = getFacultyId(userDetails);
        return ResponseEntity.ok(teachingLogService.getLogsByFacultyAndDate(facultyId, date));
    }

    @GetMapping("/logs/week")
    public ResponseEntity<List<TeachingLogDto.TeachingLogResponse>> getLogsByWeek(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        Long facultyId = getFacultyId(userDetails);
        return ResponseEntity.ok(teachingLogService.getLogsByFacultyAndDateRange(facultyId, startDate, endDate));
    }

    @PostMapping("/logs")
    public ResponseEntity<TeachingLogDto.TeachingLogResponse> addLog(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody TeachingLogDto.TeachingLogRequest request) {
        Long facultyId = getFacultyId(userDetails);
        return ResponseEntity.ok(teachingLogService.createLog(facultyId, request));
    }

    @PutMapping("/logs/{logId}")
    public ResponseEntity<TeachingLogDto.TeachingLogResponse> updateLog(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long logId,
            @RequestBody TeachingLogDto.TeachingLogRequest request) {
        Long facultyId = getFacultyId(userDetails);
        return ResponseEntity.ok(teachingLogService.updateLog(logId, facultyId, request));
    }

    private Long getFacultyId(UserDetails userDetails) {
        return userRepository.findByUsername(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found")).getId();
    }
}
