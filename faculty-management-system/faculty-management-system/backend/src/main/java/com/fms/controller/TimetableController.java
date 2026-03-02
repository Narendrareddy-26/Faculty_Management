package com.fms.controller;

import com.fms.dto.TimetableDTO;
import com.fms.service.TimetableService;
import lombok.AllArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/timetable")
@AllArgsConstructor
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:3001"})
public class TimetableController {

    private final TimetableService timetableService;

    @GetMapping("/{facultyId}")
    public ResponseEntity<List<TimetableDTO>> getTimetableByFaculty(@PathVariable Long facultyId) {
        List<TimetableDTO> timetables = timetableService.getTimetableByFaculty(facultyId);
        return ResponseEntity.ok(timetables);
    }

    @GetMapping("/{facultyId}/{dayOfWeek}")
    public ResponseEntity<List<TimetableDTO>> getTimetableByDay(
            @PathVariable Long facultyId,
            @PathVariable String dayOfWeek) {
        List<TimetableDTO> timetables = timetableService.getTimetableByFacultyAndDay(facultyId, dayOfWeek);
        return ResponseEntity.ok(timetables);
    }

    @PostMapping("/add")
    public ResponseEntity<String> addTimetable(@RequestBody Map<String, Object> request) {
        try {
            Long facultyId = ((Number) request.get("facultyId")).longValue();
            String dayOfWeek = (String) request.get("dayOfWeek");
            Integer periodNumber = ((Number) request.get("periodNumber")).intValue();
            Long classId = ((Number) request.get("classId")).longValue();

            timetableService.addTimetable(facultyId, dayOfWeek, periodNumber, classId);
            return ResponseEntity.ok("Timetable added successfully");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @DeleteMapping("/{timetableId}")
    public ResponseEntity<String> deleteTimetable(@PathVariable Long timetableId) {
        try {
            timetableService.deleteTimetable(timetableId);
            return ResponseEntity.ok("Timetable deleted successfully");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
