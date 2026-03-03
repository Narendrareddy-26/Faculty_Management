package com.fms.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class TeachingLogDto {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TeachingLogRequest {
        private Long timetableId;
        private Long subjectId;
        private String date;
        private String topicCovered;
        private String remarks;
        private String attendanceStatus;
        private int studentsPresent;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TeachingLogResponse {
        private Long id;
        private Long facultyId;
        private String facultyName;
        private Long timetableId;
        private String dayOfWeek;
        private String startTime;
        private String endTime;
        private int periodNumber;
        private Long subjectId;
        private String subjectName;
        private String subjectCode;
        private LocalDate date;
        private String topicCovered;
        private String remarks;
        private String attendanceStatus;
        private int studentsPresent;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
    }
}
