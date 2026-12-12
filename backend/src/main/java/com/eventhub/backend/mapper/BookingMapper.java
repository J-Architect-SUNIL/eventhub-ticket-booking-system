package com.eventhub.backend.mapper;

import com.eventhub.backend.entity.Booking;
import com.eventhub.backend.dto.response.BookingResponse;
import org.springframework.stereotype.Component;

@Component
public class BookingMapper {

    private final EventMapper eventMapper;

    public BookingMapper(EventMapper eventMapper) {
        this.eventMapper = eventMapper;
    }

    public BookingResponse toResponse(Booking booking) {

        return new BookingResponse(
                booking.getId(),
                booking.getUser().getId(),
                eventMapper.toResponse(booking.getEvent()),
                booking.getTickets(),
                booking.getTotalPrice(),
                booking.getBookedAt(),
                booking.getStatus()
        );
    }
}