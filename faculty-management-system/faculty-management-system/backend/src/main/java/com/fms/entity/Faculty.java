package com.fms.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "faculty")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Faculty {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String department;

    @OneToOne
    @JoinColumn(name = "subject_id", nullable = false, unique = true)
    private Subject subject;

    @OneToOne
    @JoinColumn(name = "class_id", nullable = false)
    private Class assignedClass;

    @OneToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    private String email;

    private String phone;
}
