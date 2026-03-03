package com.fms.controller;

import com.fms.dto.*;
import com.fms.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/hod")
@RequiredArgsConstructor
public class HodController {

    private final FacultyService facultyService;
    private final SubjectService subjectService;
    private final TimetableService timetableService;
    private final TeachingLogService teachingLogService;

    // Faculty Management
    @GetMapping("/faculties")
    public ResponseEntity<List<FacultyDto.FacultyResponse>> getAllFaculties() {
        return ResponseEntity.ok(facultyService.getAllFaculty());
    }

    @GetMapping("/faculties/{id}")
    public ResponseEntity<FacultyDto.FacultyResponse> getFacultyById(@PathVariable Long id) {
        return ResponseEntity.ok(facultyService.getFacultyById(id));
    }

    @PostMapping("/faculties")
    public ResponseEntity<FacultyDto.FacultyResponse> createFaculty(@RequestBody FacultyDto.FacultyRequest request) {
        return ResponseEntity.ok(facultyService.createFaculty(request));
    }

    @PutMapping("/faculties/{id}")
    public ResponseEntity<FacultyDto.FacultyResponse> updateFaculty(
            @PathVariable Long id, @RequestBody FacultyDto.FacultyRequest request) {
        return ResponseEntity.ok(facultyService.updateFaculty(id, request));
    }

    @DeleteMapping("/faculties/{id}")
    public ResponseEntity<Void> deleteFaculty(@PathVariable Long id) {
        facultyService.deleteFaculty(id);
        return ResponseEntity.ok().build();
    }

    // Subject Management
    @GetMapping("/subjects")
    public ResponseEntity<List<SubjectDto.SubjectResponse>> getAllSubjects() {
        return ResponseEntity.ok(subjectService.getAllSubjects());
    }

    @PostMapping("/subjects")
    public ResponseEntity<SubjectDto.SubjectResponse> createSubject(@RequestBody SubjectDto.SubjectRequest request) {
        return ResponseEntity.ok(subjectService.createSubject(request));
    }

    @PutMapping("/subjects/{subjectId}/assign/{facultyId}")
    public ResponseEntity<SubjectDto.SubjectResponse> assignFacultyToSubject(
            @PathVariable Long subjectId, @PathVariable Long facultyId) {
        return ResponseEntity.ok(subjectService.assignFaculty(subjectId, facultyId));
    }

    // Timetable Management
    @GetMapping("/timetable")
    public ResponseEntity<List<TimetableDto.TimetableResponse>> getAllTimetables() {
        return ResponseEntity.ok(timetableService.getAllTimetables());
    }

    @GetMapping("/timetable/faculty/{facultyId}")
    public ResponseEntity<List<TimetableDto.TimetableResponse>> getTimetableByFaculty(@PathVariable Long facultyId) {
        return ResponseEntity.ok(timetableService.getTimetableForFaculty(facultyId));
    }

    @PostMapping("/timetable")
    public ResponseEntity<TimetableDto.TimetableResponse> createTimetableEntry(
            @RequestBody TimetableDto.TimetableRequest request) {
        return ResponseEntity.ok(timetableService.createEntry(request));
    }

    @PutMapping("/timetable/{id}")
    public ResponseEntity<TimetableDto.TimetableResponse> updateTimetableEntry(
            @PathVariable Long id, @RequestBody TimetableDto.TimetableRequest request) {
        return ResponseEntity.ok(timetableService.updateEntry(id, request));
    }

    @DeleteMapping("/timetable/{id}")
    public ResponseEntity<Void> deleteTimetableEntry(@PathVariable Long id) {
        timetableService.deleteEntry(id);
        return ResponseEntity.ok().build();
    }

    // Teaching Logs & Reports
    @GetMapping("/logs/faculty/{facultyId}")
    public ResponseEntity<List<TeachingLogDto.TeachingLogResponse>> getLogsByFaculty(@PathVariable Long facultyId) {
        return ResponseEntity.ok(teachingLogService.getLogsByFaculty(facultyId));
    }

    @GetMapping("/reports/daily")
    public ResponseEntity<List<TeachingLogDto.TeachingLogResponse>> getDailyReport(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(teachingLogService.getDailyReport(date));
    }

    @GetMapping("/reports/weekly")
    public ResponseEntity<List<TeachingLogDto.TeachingLogResponse>> getWeeklyReport(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        return ResponseEntity.ok(teachingLogService.getWeeklyReport(startDate, endDate));
    }
}
