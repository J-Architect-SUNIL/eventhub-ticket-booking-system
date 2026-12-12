package com.eventhub.backend.dto.request;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.nio.charset.StandardCharsets;

public record RegisterRequest(

        @NotBlank(message = "Name is required")
        String name,

        @NotBlank(message = "Email is required")
        @Email(message = "Invalid email address")
        String email,

        @NotBlank(message = "Password is required")
        @Size(min = 8, max = 64,
                message = "Password must contain 8 to 64 characters")
        String password

) {

        @AssertTrue(message = "Password must not exceed 72 bytes")
        public boolean isPasswordByteLengthValid() {
                return password == null ||
                        password.getBytes(StandardCharsets.UTF_8).length <= 72;
        }
}