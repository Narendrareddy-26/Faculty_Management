package com.fms.service;

import com.fms.dto.FacultyDTO;
import com.fms.entity.Faculty;
import com.fms.repository.FacultyRepository;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@AllArgsConstructor
public class FacultyService {

    private final FacultyRepository facultyRepository;

    public FacultyDTO getFacultyByUserId(Long userId) {
        Faculty faculty = facultyRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Faculty not found"));
        return mapToDTO(faculty);
    }

    public FacultyDTO getFacultyById(Long facultyId) {
        Faculty faculty = facultyRepository.findById(facultyId)
                .orElseThrow(() -> new RuntimeException("Faculty not found"));
        return mapToDTO(faculty);
    }

    public List<FacultyDTO> getAllFaculty() {
        return facultyRepository.findAll().stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    private FacultyDTO mapToDTO(Faculty faculty) {
        FacultyDTO dto = new FacultyDTO();
        dto.setId(faculty.getId());
        dto.setName(faculty.getName());
        dto.setDepartment(faculty.getDepartment());
        dto.setEmail(faculty.getEmail());
        dto.setPhone(faculty.getPhone());

        if (faculty.getSubject() != null) {
            com.fms.dto.SubjectDTO subjectDTO = new com.fms.dto.SubjectDTO();
            subjectDTO.setId(faculty.getSubject().getId());
            subjectDTO.setName(faculty.getSubject().getName());
            subjectDTO.setCode(faculty.getSubject().getCode());
            dto.setSubject(subjectDTO);
        }

        if (faculty.getAssignedClass() != null) {
            com.fms.dto.ClassDTO classDTO = new com.fms.dto.ClassDTO();
            classDTO.setId(faculty.getAssignedClass().getId());
            classDTO.setClassName(faculty.getAssignedClass().getClassName());
            classDTO.setSection(faculty.getAssignedClass().getSection());
            classDTO.setDepartment(faculty.getAssignedClass().getDepartment());
            classDTO.setTotalStudents(faculty.getAssignedClass().getTotalStudents());
            dto.setAssignedClass(classDTO);
        }

        return dto;
    }
}
