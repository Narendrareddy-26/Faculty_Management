package com.fms.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

public class SubjectDto {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SubjectRequest {
        private String subjectCode;
        private String subjectName;
        private String department;
        private int semester;
        private Long facultyId;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SubjectResponse {
        private Long id;
        private String subjectCode;
        private String subjectName;
        private String department;
        private int semester;
        private Long facultyId;
        private String facultyName;
    }
}
