package com.eventhub.backend.dto.response;

import com.eventhub.backend.enums.Role;

public record UserResponse(
        Long id,
        String name,
        String email,
        Role role
) {}