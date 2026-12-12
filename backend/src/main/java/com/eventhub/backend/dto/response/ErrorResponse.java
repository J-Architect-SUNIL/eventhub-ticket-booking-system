package com.eventhub.backend.dto.response;

public record ErrorResponse(
        int status,
        String message
) {}