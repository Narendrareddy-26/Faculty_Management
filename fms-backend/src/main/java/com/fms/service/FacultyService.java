package com.fms.service;

import com.fms.dto.FacultyDto;
import com.fms.dto.SubjectDto;
import com.fms.entity.Subject;
import com.fms.entity.User;
import com.fms.repository.SubjectRepository;
import com.fms.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FacultyService {

    private final UserRepository userRepository;
    private final SubjectRepository subjectRepository;
    private final PasswordEncoder passwordEncoder;

    public FacultyDto.FacultyResponse createFaculty(FacultyDto.FacultyRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new RuntimeException("Username already exists");
        }
        User user = new User();
        user.setUsername(request.getUsername());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setFullName(request.getFullName());
        user.setEmail(request.getEmail());
        user.setDepartment(request.getDepartment());
        user.setPhoneNumber(request.getPhoneNumber());
        user.setRole(User.Role.FACULTY);
        user.setActive(true);
        User saved = userRepository.save(user);
        return mapToResponse(saved);
    }

    public List<FacultyDto.FacultyResponse> getAllFaculty() {
        return userRepository.findByRole(User.Role.FACULTY)
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    public FacultyDto.FacultyResponse getFacultyById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Faculty not found"));
        return mapToResponse(user);
    }

    public FacultyDto.FacultyResponse updateFaculty(Long id, FacultyDto.FacultyRequest request) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Faculty not found"));
        user.setFullName(request.getFullName());
        user.setEmail(request.getEmail());
        user.setDepartment(request.getDepartment());
        user.setPhoneNumber(request.getPhoneNumber());
        if (request.getPassword() != null && !request.getPassword().isEmpty()) {
            user.setPassword(passwordEncoder.encode(request.getPassword()));
        }
        return mapToResponse(userRepository.save(user));
    }

    public void deleteFaculty(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Faculty not found"));
        user.setActive(false);
        userRepository.save(user);
    }

    private FacultyDto.FacultyResponse mapToResponse(User user) {
        FacultyDto.FacultyResponse response = new FacultyDto.FacultyResponse();
        response.setId(user.getId());
        response.setUsername(user.getUsername());
        response.setFullName(user.getFullName());
        response.setEmail(user.getEmail());
        response.setDepartment(user.getDepartment());
        response.setPhoneNumber(user.getPhoneNumber());
        response.setRole(user.getRole().name());
        response.setActive(user.isActive());

        Optional<Subject> subject = subjectRepository.findByFacultyId(user.getId());
        subject.ifPresent(s -> {
            SubjectDto.SubjectResponse subjectResponse = new SubjectDto.SubjectResponse(
                    s.getId(), s.getSubjectCode(), s.getSubjectName(),
                    s.getDepartment(), s.getSemester(), user.getId(), user.getFullName()
            );
            response.setAssignedSubject(subjectResponse);
        });
        return response;
    }
}
