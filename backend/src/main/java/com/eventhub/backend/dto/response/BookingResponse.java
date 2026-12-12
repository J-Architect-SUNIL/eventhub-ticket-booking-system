package com.eventhub.backend.dto.response;

import com.eventhub.backend.entity.BookingStatus;

import java.math.BigDecimal;
import java.time.Instant;

public record BookingResponse(
        Long id,
        Long userId,
        EventResponse event,
        Integer tickets,
        BigDecimal totalPrice,
        Instant bookedAt,
        BookingStatus status
) {
}