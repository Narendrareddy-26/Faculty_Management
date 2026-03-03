package com.fms.config;

import com.fms.entity.Subject;
import com.fms.entity.Timetable;
import com.fms.entity.User;
import com.fms.repository.SubjectRepository;
import com.fms.repository.TimetableRepository;
import com.fms.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final SubjectRepository subjectRepository;
    private final TimetableRepository timetableRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (!userRepository.existsByUsername("hod")) {
            // Create HOD
            User hod = new User();
            hod.setUsername("hod");
            hod.setPassword(passwordEncoder.encode("hod123"));
            hod.setFullName("Dr. Rajesh Kumar");
            hod.setEmail("hod@college.edu");
            hod.setDepartment("Computer Science");
            hod.setPhoneNumber("9876543210");
            hod.setRole(User.Role.HOD);
            hod.setActive(true);
            userRepository.save(hod);

            // Create Faculty 1
            User faculty1 = new User();
            faculty1.setUsername("faculty1");
            faculty1.setPassword(passwordEncoder.encode("faculty123"));
            faculty1.setFullName("Prof. Anita Sharma");
            faculty1.setEmail("anita@college.edu");
            faculty1.setDepartment("Computer Science");
            faculty1.setPhoneNumber("9876543211");
            faculty1.setRole(User.Role.FACULTY);
            faculty1.setActive(true);
            userRepository.save(faculty1);

            // Create Faculty 2
            User faculty2 = new User();
            faculty2.setUsername("faculty2");
            faculty2.setPassword(passwordEncoder.encode("faculty123"));
            faculty2.setFullName("Prof. Ramesh Verma");
            faculty2.setEmail("ramesh@college.edu");
            faculty2.setDepartment("Computer Science");
            faculty2.setPhoneNumber("9876543212");
            faculty2.setRole(User.Role.FACULTY);
            faculty2.setActive(true);
            userRepository.save(faculty2);

            // Create Faculty 3
            User faculty3 = new User();
            faculty3.setUsername("faculty3");
            faculty3.setPassword(passwordEncoder.encode("faculty123"));
            faculty3.setFullName("Prof. Sunita Patel");
            faculty3.setEmail("sunita@college.edu");
            faculty3.setDepartment("Computer Science");
            faculty3.setPhoneNumber("9876543213");
            faculty3.setRole(User.Role.FACULTY);
            faculty3.setActive(true);
            userRepository.save(faculty3);

            // Create Subjects
            Subject sub1 = new Subject();
            sub1.setSubjectCode("CS301");
            sub1.setSubjectName("Data Structures & Algorithms");
            sub1.setDepartment("Computer Science");
            sub1.setSemester(3);
            sub1.setFaculty(faculty1);
            subjectRepository.save(sub1);

            Subject sub2 = new Subject();
            sub2.setSubjectCode("CS401");
            sub2.setSubjectName("Database Management Systems");
            sub2.setDepartment("Computer Science");
            sub2.setSemester(4);
            sub2.setFaculty(faculty2);
            subjectRepository.save(sub2);

            Subject sub3 = new Subject();
            sub3.setSubjectCode("CS501");
            sub3.setSubjectName("Operating Systems");
            sub3.setDepartment("Computer Science");
            sub3.setSemester(5);
            sub3.setFaculty(faculty3);
            subjectRepository.save(sub3);

            // Create timetable for Faculty 1
            createTimetableForFaculty(faculty1, sub1);
            // Create timetable for Faculty 2
            createTimetableForFaculty(faculty2, sub2);
            // Create timetable for Faculty 3
            createTimetableForFaculty(faculty3, sub3);

            System.out.println("=== Sample Data Initialized ===");
            System.out.println("HOD Login: hod / hod123");
            System.out.println("Faculty 1: faculty1 / faculty123");
            System.out.println("Faculty 2: faculty2 / faculty123");
            System.out.println("Faculty 3: faculty3 / faculty123");
        }
    }

    private void createTimetableForFaculty(User faculty, Subject subject) {
        // Period schedule: 8:45-9:45, 9:45-10:45, 10:45-11:45, 11:45-12:45, 
        // LUNCH 12:45-1:45, 1:45-2:45, 2:45-3:45, 3:45-4:45
        String[][] periods = {
            {"08:45", "09:45", "1"},
            {"09:45", "10:45", "2"},
            {"10:45", "11:45", "3"},
            {"11:45", "12:45", "4"},
            {"12:45", "13:45", "LUNCH"},
            {"13:45", "14:45", "5"},
            {"14:45", "15:45", "6"},
            {"15:45", "16:45", "7"}
        };

        Timetable.DayOfWeek[] days = Timetable.DayOfWeek.values();

        int periodCounter = 0;
        for (Timetable.DayOfWeek day : days) {
            int pNum = 1;
            for (String[] period : periods) {
                Timetable tt = new Timetable();
                tt.setFaculty(faculty);
                tt.setDayOfWeek(day);
                tt.setStartTime(period[0]);
                tt.setEndTime(period[1]);

                if (period[2].equals("LUNCH")) {
                    tt.setPeriodType(Timetable.PeriodType.LUNCH);
                    tt.setPeriodNumber(0);
                    tt.setSubject(null);
                    tt.setClassroom("--");
                } else {
                    tt.setPeriodNumber(pNum++);
                    // Assign teaching or free based on pattern
                    boolean isTeaching = (periodCounter % 3 != 2); // Every 3rd period is free
                    if (isTeaching) {
                        tt.setPeriodType(Timetable.PeriodType.TEACHING);
                        tt.setSubject(subject);
                        tt.setClassroom("CSE-" + (101 + (int)(Math.random() * 5)));
                    } else {
                        tt.setPeriodType(Timetable.PeriodType.FREE);
                        tt.setSubject(null);
                        tt.setClassroom("--");
                    }
                    periodCounter++;
                }
                timetableRepository.save(tt);
            }
        }
    }
}
