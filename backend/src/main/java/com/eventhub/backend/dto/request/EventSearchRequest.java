package com.eventhub.backend.dto.request;

import java.math.BigDecimal;
import java.time.Instant;

public record EventSearchRequest(
        String name,
        String venue,
        String category,
        Instant startDate,
        Instant endDate,
        BigDecimal minPrice,
        BigDecimal maxPrice
) {
}