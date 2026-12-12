package com.eventhub.backend.dto.request;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;

public record EventRequest(

        @NotBlank(message = "Event code is required")
        String eventCode,

        @NotBlank(message = "Event name is required")
        String name,

        @NotBlank(message = "Venue is required")
        String venue,

        @NotBlank(message = "Category is required")
        String category,

        @NotNull(message = "Event date is required")
        @Future(message = "Event date must be in the future")
        Instant dateTime,

        @NotNull(message = "Ticket price is required")
        @DecimalMin(value = "0.00")
        @Digits(integer = 10, fraction = 2)
        BigDecimal ticketPrice,

        @NotNull(message = "Available seats are required")
        @PositiveOrZero(message = "Seats cannot be negative")
        Integer seatsAvailable

) {}