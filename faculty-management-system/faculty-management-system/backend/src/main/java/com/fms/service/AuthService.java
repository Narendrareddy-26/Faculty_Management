package com.fms.service;

import com.fms.dto.AuthRequest;
import com.fms.dto.AuthResponse;
import com.fms.entity.User;
import com.fms.repository.UserRepository;
import com.fms.repository.FacultyRepository;
import com.fms.security.JwtTokenProvider;
import lombok.AllArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@AllArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final FacultyRepository facultyRepository;
    private final JwtTokenProvider tokenProvider;
    private final PasswordEncoder passwordEncoder;
    private final FacultyService facultyService;

    public AuthResponse login(AuthRequest request) throws Exception {
        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new Exception("User not found"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new Exception("Invalid password");
        }

        String token = tokenProvider.generateToken(user.getId(), user.getUsername(), user.getRole().toString());

        AuthResponse response = new AuthResponse();
        response.setToken(token);
        response.setId(user.getId());
        response.setUsername(user.getUsername());
        response.setRole(user.getRole().toString());

        if (user.getRole().toString().equals("FACULTY")) {
            response.setFaculty(facultyService.getFacultyByUserId(user.getId()));
        }

        return response;
    }
}
