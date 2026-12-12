package com.eventhub.backend.service;

import com.eventhub.backend.dto.request.RegisterRequest;
import com.eventhub.backend.dto.response.UserResponse;
import com.eventhub.backend.entity.User;
import com.eventhub.backend.enums.Role;
import com.eventhub.backend.exception.UserAlreadyExistsException;
import com.eventhub.backend.repository.UserRepository;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import static org.mockito.ArgumentMatchers.any;

import org.mockito.Spy;
import com.eventhub.backend.mapper.UserMapper;


@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Spy
    private UserMapper userMapper = new UserMapper();

    @InjectMocks
    private AuthService authService;

    @Test
    void shouldRegisterUserSuccessfully() {

        // Arrange
        RegisterRequest request = new RegisterRequest(
                "Sunil",
                "sunil@example.com",
                "Password@123"
        );

        when(userRepository.existsByEmailIgnoreCase(request.email()))
                .thenReturn(false);

        when(passwordEncoder.encode(request.password()))
                .thenReturn("encodedPassword");

        when(userRepository.save(any(User.class)))
                .thenAnswer(invocation -> {
                    User user = invocation.getArgument(0);
                    user.setId(1L);
                    return user;
                });

        // Act
        UserResponse response = authService.register(request);

        // Assert
        assertNotNull(response);
        assertEquals(1L, response.id());
        assertEquals(request.name(), response.name());
        assertEquals(request.email(), response.email());
        assertEquals(Role.USER, response.role());

        verify(userRepository).save(argThat(user ->
                "encodedPassword".equals(user.getPassword())
                        && user.getRole() == Role.USER
        ));
    }

    @Test
    void shouldRejectRegistrationWhenEmailAlreadyExists() {

        // Arrange
        RegisterRequest request = new RegisterRequest(
                "Sunil",
                "sunil@example.com",
                "Password@123"
        );

        when(userRepository.existsByEmailIgnoreCase(request.email()))
                .thenReturn(true);

        // Act
        UserAlreadyExistsException exception = assertThrows(
                UserAlreadyExistsException.class,
                () -> authService.register(request)
        );

        // Assert
        assertEquals("Email already registered", exception.getMessage());

        verify(userRepository, never()).save(any(User.class));
        verifyNoInteractions(passwordEncoder);
    }
}