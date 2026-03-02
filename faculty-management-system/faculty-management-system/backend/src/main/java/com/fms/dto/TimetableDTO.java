package com.fms.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TimetableDTO {
    private Long id;
    private String dayOfWeek;
    private Integer periodNumber;
    private ClassDTO assignedClass;
    private Boolean isLunch;
}
