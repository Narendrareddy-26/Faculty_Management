package com.fms.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TeachingLogDTO {
    private Long id;
    private Long facultyId;
    private Long classId;
    private LocalDate date;
    private Integer periodNumber;
    private String topicTaught;
    private String status;
    private String createdAt;
    private String updatedAt;
}
