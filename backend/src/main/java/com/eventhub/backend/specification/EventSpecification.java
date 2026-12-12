package com.eventhub.backend.specification;

import com.eventhub.backend.dto.request.EventSearchRequest;
import com.eventhub.backend.entity.Event;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

public final class EventSpecification {

    private EventSpecification() {
    }

    public static Specification<Event> search(
            EventSearchRequest request
    ) {
        return (root, query, cb) -> {

            List<Predicate> predicates = new ArrayList<>();

            // Only upcoming events
            predicates.add(
                    cb.greaterThan(root.get("dateTime"), Instant.now())
            );

            if (hasText(request.name())) {
                predicates.add(cb.like(
                        cb.lower(root.get("name")),
                        "%" + request.name().trim()
                                .toLowerCase(Locale.ROOT) + "%"
                ));
            }

            if (hasText(request.venue())) {
                predicates.add(cb.like(
                        cb.lower(root.get("venue")),
                        "%" + request.venue().trim()
                                .toLowerCase(Locale.ROOT) + "%"
                ));
            }

            if (hasText(request.category())) {
                predicates.add(cb.equal(
                        cb.lower(root.get("category")),
                        request.category().trim()
                                .toLowerCase(Locale.ROOT)
                ));
            }

            if (request.startDate() != null) {
                predicates.add(cb.greaterThanOrEqualTo(
                        root.get("dateTime"),
                        request.startDate()
                ));
            }

            if (request.endDate() != null) {
                predicates.add(cb.lessThanOrEqualTo(
                        root.get("dateTime"),
                        request.endDate()
                ));
            }

            if (request.minPrice() != null) {
                predicates.add(cb.greaterThanOrEqualTo(
                        root.get("ticketPrice"),
                        request.minPrice()
                ));
            }

            if (request.maxPrice() != null) {
                predicates.add(cb.lessThanOrEqualTo(
                        root.get("ticketPrice"),
                        request.maxPrice()
                ));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    private static boolean hasText(String value) {
        return value != null && !value.isBlank();
    }
}