package com.fms.repository;

import com.fms.entity.Subject;
import com.fms.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface SubjectRepository extends JpaRepository<Subject, Long> {
    Optional<Subject> findByFaculty(User faculty);
    Optional<Subject> findByFacultyId(Long facultyId);
    boolean existsBySubjectCode(String subjectCode);
}
