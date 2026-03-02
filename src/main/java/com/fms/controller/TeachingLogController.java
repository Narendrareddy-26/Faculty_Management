package com.fms.controller;

import com.fms.dto.TeachingLogDTO;
import com.fms.service.TeachingLogService;
import lombok.AllArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/teaching-log")
@AllArgsConstructor
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:3001"})
public class TeachingLogController {

    private final TeachingLogService teachingLogService;

    @PostMapping("/add")
    public ResponseEntity<?> addTeachingLog(@RequestBody Map<String, Object> request) {
        try {
            Long facultyId = ((Number) request.get("facultyId")).longValue();
            Long classId = ((Number) request.get("classId")).longValue();
            LocalDate date = LocalDate.parse((String) request.get("date"));
            Integer periodNumber = ((Number) request.get("periodNumber")).intValue();
            String topicTaught = (String) request.get("topicTaught");
            String status = (String) request.get("status");

            TeachingLogDTO logDTO = teachingLogService.addTeachingLog(facultyId, classId, date, periodNumber, topicTaught, status);
            return ResponseEntity.ok(logDTO);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PutMapping("/update/{logId}")
    public ResponseEntity<?> updateTeachingLog(
            @PathVariable Long logId,
            @RequestBody Map<String, Object> request) {
        try {
            String topicTaught = (String) request.get("topicTaught");
            String status = (String) request.get("status");

            TeachingLogDTO logDTO = teachingLogService.updateTeachingLog(logId, topicTaught, status);
            return ResponseEntity.ok(logDTO);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/{facultyId}")
    public ResponseEntity<List<TeachingLogDTO>> getTeachingLogsByFaculty(@PathVariable Long facultyId) {
        List<TeachingLogDTO> logs = teachingLogService.getTeachingLogsByFaculty(facultyId);
        return ResponseEntity.ok(logs);
    }

    @GetMapping("/{facultyId}/{date}")
    public ResponseEntity<List<TeachingLogDTO>> getTeachingLogsByDate(
            @PathVariable Long facultyId,
            @PathVariable String date) {
        LocalDate localDate = LocalDate.parse(date);
        List<TeachingLogDTO> logs = teachingLogService.getTeachingLogsByFacultyAndDate(facultyId, localDate);
        return ResponseEntity.ok(logs);
    }

    @DeleteMapping("/{logId}")
    public ResponseEntity<String> deleteTeachingLog(@PathVariable Long logId) {
        try {
            teachingLogService.deleteTeachingLog(logId);
            return ResponseEntity.ok("Teaching log deleted successfully");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
