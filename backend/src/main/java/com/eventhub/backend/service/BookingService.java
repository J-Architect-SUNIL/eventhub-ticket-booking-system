package com.eventhub.backend.service;

import com.eventhub.backend.dto.request.BookingRequest;
import com.eventhub.backend.dto.response.BookingResponse;
import com.eventhub.backend.mapper.BookingMapper;
import com.eventhub.backend.repository.BookingRepository;
import com.eventhub.backend.repository.EventRepository;
import com.eventhub.backend.repository.UserRepository;
import org.springframework.stereotype.Service;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final EventRepository eventRepository;
    private final UserRepository userRepository;
    private final BookingMapper bookingMapper;

    public BookingService(
            BookingRepository bookingRepository,
            EventRepository eventRepository,
            UserRepository userRepository,
            BookingMapper bookingMapper
    ) {
        this.bookingRepository = bookingRepository;
        this.eventRepository = eventRepository;
        this.userRepository = userRepository;
        this.bookingMapper = bookingMapper;
    }

    public BookingResponse bookTickets(
            Long eventId,
            String email,
            BookingRequest request
    ) {
        throw new UnsupportedOperationException(
                "Ticket booking not implemented"
        );
    }
}