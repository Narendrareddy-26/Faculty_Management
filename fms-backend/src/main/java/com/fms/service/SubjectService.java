package com.fms.service;

import com.fms.dto.SubjectDto;
import com.fms.entity.Subject;
import com.fms.entity.User;
import com.fms.repository.SubjectRepository;
import com.fms.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SubjectService {

    private final SubjectRepository subjectRepository;
    private final UserRepository userRepository;

    public SubjectDto.SubjectResponse createSubject(SubjectDto.SubjectRequest request) {
        User faculty = null;
        if (request.getFacultyId() != null) {
            faculty = userRepository.findById(request.getFacultyId())
                    .orElseThrow(() -> new RuntimeException("Faculty not found"));
            if (subjectRepository.findByFacultyId(request.getFacultyId()).isPresent()) {
                throw new RuntimeException("Faculty already has an assigned subject");
            }
        }
        Subject subject = new Subject();
        subject.setSubjectCode(request.getSubjectCode());
        subject.setSubjectName(request.getSubjectName());
        subject.setDepartment(request.getDepartment());
        subject.setSemester(request.getSemester());
        subject.setFaculty(faculty);
        return mapToResponse(subjectRepository.save(subject));
    }

    public List<SubjectDto.SubjectResponse> getAllSubjects() {
        return subjectRepository.findAll().stream()
                .map(this::mapToResponse).collect(Collectors.toList());
    }

    public SubjectDto.SubjectResponse assignFaculty(Long subjectId, Long facultyId) {
        Subject subject = subjectRepository.findById(subjectId)
                .orElseThrow(() -> new RuntimeException("Subject not found"));
        User faculty = userRepository.findById(facultyId)
                .orElseThrow(() -> new RuntimeException("Faculty not found"));
        if (subjectRepository.findByFacultyId(facultyId).isPresent()) {
            throw new RuntimeException("Faculty already has an assigned subject");
        }
        subject.setFaculty(faculty);
        return mapToResponse(subjectRepository.save(subject));
    }

    private SubjectDto.SubjectResponse mapToResponse(Subject s) {
        return new SubjectDto.SubjectResponse(
                s.getId(), s.getSubjectCode(), s.getSubjectName(),
                s.getDepartment(), s.getSemester(),
                s.getFaculty() != null ? s.getFaculty().getId() : null,
                s.getFaculty() != null ? s.getFaculty().getFullName() : null
        );
    }
}
