package com.fms.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

public class FacultyDto {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class FacultyRequest {
        private String username;
        private String password;
        private String fullName;
        private String email;
        private String department;
        private String phoneNumber;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class FacultyResponse {
        private Long id;
        private String username;
        private String fullName;
        private String email;
        private String department;
        private String phoneNumber;
        private String role;
        private boolean active;
        private SubjectDto.SubjectResponse assignedSubject;
    }
}
