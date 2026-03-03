package com.fms.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

public class TimetableDto {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TimetableRequest {
        private Long facultyId;
        private Long subjectId;
        private String dayOfWeek;
        private String startTime;
        private String endTime;
        private int periodNumber;
        private String periodType;
        private String classroom;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TimetableResponse {
        private Long id;
        private Long facultyId;
        private String facultyName;
        private Long subjectId;
        private String subjectName;
        private String subjectCode;
        private String dayOfWeek;
        private String startTime;
        private String endTime;
        private int periodNumber;
        private String periodType;
        private String classroom;
    }
}
