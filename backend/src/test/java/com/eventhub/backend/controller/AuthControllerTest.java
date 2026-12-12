package com.eventhub.backend.controller;

import com.eventhub.backend.dto.request.LoginRequest;
import com.eventhub.backend.dto.request.RegisterRequest;
import com.eventhub.backend.dto.response.AuthResponse;
import com.eventhub.backend.dto.response.UserResponse;
import com.eventhub.backend.enums.Role;
import com.eventhub.backend.exception.GlobalExceptionHandler;
import com.eventhub.backend.exception.UserAlreadyExistsException;
import com.eventhub.backend.service.AuthService;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class AuthControllerTest {

    private MockMvc mockMvc;
    private AuthService authService;

    @BeforeEach
    void setUp() {

        authService = mock(AuthService.class);

        mockMvc = MockMvcBuilders
                .standaloneSetup(new AuthController(authService))
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Test
    void shouldReturn201WhenRegistrationIsSuccessful()
            throws Exception {

        RegisterRequest request = new RegisterRequest(
                "Sunil",
                "sunil@example.com",
                "Password@123"
        );

        UserResponse response = new UserResponse(
                1L,
                request.name(),
                request.email(),
                Role.USER
        );

        when(authService.register(request))
                .thenReturn(response);

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                    "name": "Sunil",
                                    "email": "sunil@example.com",
                                    "password": "Password@123"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.name").value("Sunil"))
                .andExpect(jsonPath("$.email").value("sunil@example.com"))
                .andExpect(jsonPath("$.role").value("USER"))
                .andExpect(jsonPath("$.password").doesNotExist());

        verify(authService).register(request);
    }

    @Test
    void shouldReturn409WhenEmailAlreadyExists() throws Exception {

        RegisterRequest request = new RegisterRequest(
                "Sunil",
                "sunil@example.com",
                "Password@123"
        );

        when(authService.register(request))
                .thenThrow(new UserAlreadyExistsException(
                        "Email already registered"
                ));

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            {
                                "name": "Sunil",
                                "email": "sunil@example.com",
                                "password": "Password@123"
                            }
                            """))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409))
                .andExpect(jsonPath("$.message")
                        .value("Email already registered"));
    }

    @Test
    void shouldReturn400WhenRegistrationDetailsAreInvalid()
            throws Exception {

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            {
                                "name": "",
                                "email": "invalid-email",
                                "password": "123"
                            }
                            """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message")
                        .value("Validation failed"))
                .andExpect(jsonPath("$.errors.name")
                        .value("Name is required"))
                .andExpect(jsonPath("$.errors.email")
                        .value("Invalid email address"))
                .andExpect(jsonPath("$.errors.password")
                        .value("Password must contain 8 to 64 characters"));

        verifyNoInteractions(authService);
    }
    @Test
    void shouldRejectPasswordExceeding72Bytes() throws Exception {

        String password = "あ".repeat(30);

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            {
                                "name": "Sunil",
                                "email": "sunil@example.com",
                                "password": "%s"
                            }
                            """.formatted(password)))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(authService);
    }
    @Test
    void shouldReturn200WhenLoginIsSuccessful() throws Exception {

        LoginRequest request = new LoginRequest(
                "sunil@example.com",
                "Password@123"
        );

        UserResponse user = new UserResponse(
                1L, "Sunil", request.email(), Role.USER
        );

        when(authService.login(request))
                .thenReturn(new AuthResponse("mock-token", user));

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            {
                                "email": "sunil@example.com",
                                "password": "Password@123"
                            }
                            """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").value("mock-token"))
                .andExpect(jsonPath("$.user.role").value("USER"))
                .andExpect(jsonPath("$.user.password").doesNotExist());
    }
    @Test
    void shouldReturn401WhenCredentialsAreInvalid() throws Exception {

        when(authService.login(any(LoginRequest.class)))
                .thenThrow(new BadCredentialsException("Invalid credentials"));

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            {
                                "email": "sunil@example.com",
                                "password": "wrong-password"
                            }
                            """))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Invalid credentials"));
    }
}