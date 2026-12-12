package com.eventhub.backend.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record AddSeatsRequest(

        @NotNull(message = "Number of seats is required")
        @Positive(message = "Seats must be greater than zero")
        Integer seats

) {
}