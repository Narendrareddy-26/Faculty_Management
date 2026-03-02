package com.fms.controller;

import com.fms.dto.FacultyDTO;
import com.fms.service.FacultyService;
import lombok.AllArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/faculty")
@AllArgsConstructor
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:3001"})
public class FacultyController {

    private final FacultyService facultyService;

    @GetMapping("/profile/{userId}")
    public ResponseEntity<FacultyDTO> getFacultyProfile(@PathVariable Long userId) {
        try {
            FacultyDTO faculty = facultyService.getFacultyByUserId(userId);
            return ResponseEntity.ok(faculty);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/{facultyId}")
    public ResponseEntity<FacultyDTO> getFacultyById(@PathVariable Long facultyId) {
        try {
            FacultyDTO faculty = facultyService.getFacultyById(facultyId);
            return ResponseEntity.ok(faculty);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/all")
    public ResponseEntity<List<FacultyDTO>> getAllFaculty() {
        List<FacultyDTO> faculties = facultyService.getAllFaculty();
        return ResponseEntity.ok(faculties);
    }
}
