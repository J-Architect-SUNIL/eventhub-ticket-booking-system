package com.eventhub.backend.service;

import com.eventhub.backend.dto.request.RegisterRequest;
import com.eventhub.backend.dto.response.UserResponse;
import com.eventhub.backend.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;

public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public UserResponse register(RegisterRequest request) {
        throw new UnsupportedOperationException("Not implemented");
    }
}