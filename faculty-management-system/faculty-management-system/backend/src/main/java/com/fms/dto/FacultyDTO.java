package com.fms.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class FacultyDTO {
    private Long id;
    private String name;
    private String department;
    private String email;
    private String phone;
    private SubjectDTO subject;
    private ClassDTO assignedClass;
}
