package com.eventhub.backend.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record BookingRequest(

        @NotNull(message = "Ticket quantity is required")
        @Positive(message = "Tickets must be greater than zero")
        Integer tickets

) {
}