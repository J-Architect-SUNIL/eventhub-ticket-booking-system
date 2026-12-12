package com.eventhub.backend.dto.response;

import java.math.BigDecimal;
import java.time.Instant;

public record EventResponse(
        Long id,
        String eventCode,
        String name,
        String venue,
        String category,
        Instant dateTime,
        BigDecimal ticketPrice,
        Integer seatsAvailable
) {}