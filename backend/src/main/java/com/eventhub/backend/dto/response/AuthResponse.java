package com.eventhub.backend.dto.response;

public record AuthResponse(
        String token,
        UserResponse user
) {}