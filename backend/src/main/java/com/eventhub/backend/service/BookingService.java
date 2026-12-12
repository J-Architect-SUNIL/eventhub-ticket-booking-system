package com.eventhub.backend.service;

import com.eventhub.backend.dto.request.BookingRequest;
import com.eventhub.backend.dto.response.BookingResponse;
import com.eventhub.backend.entity.Booking;
import com.eventhub.backend.entity.Event;
import com.eventhub.backend.entity.User;
import com.eventhub.backend.enums.BookingStatus;
import com.eventhub.backend.exception.ForbiddenOperationException;
import com.eventhub.backend.exception.ResourceNotFoundException;
import com.eventhub.backend.mapper.BookingMapper;
import com.eventhub.backend.repository.BookingRepository;
import com.eventhub.backend.repository.EventRepository;
import com.eventhub.backend.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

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

    @Transactional
    public BookingResponse bookTickets(
            Long eventId,
            String email,
            BookingRequest request
    ) {
        if (request.tickets() == null || request.tickets() <= 0) {
            throw new IllegalArgumentException(
                    "Tickets must be greater than zero"
            );
        }

        Event event = eventRepository.findByIdForUpdate(eventId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Event not found")
                );

        if (!event.getDateTime().isAfter(Instant.now())) {
            throw new IllegalArgumentException(
                    "Event has already started"
            );
        }

        if (request.tickets() > event.getSeatsAvailable()) {
            throw new IllegalArgumentException(
                    "Insufficient seats available"
            );
        }

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found")
                );

        BigDecimal totalPrice = event.getTicketPrice()
                .multiply(BigDecimal.valueOf(request.tickets()));

        Booking booking = new Booking();

        booking.setUser(user);
        booking.setEvent(event);
        booking.setTickets(request.tickets());
        booking.setTotalPrice(totalPrice);
        booking.setBookedAt(Instant.now());
        booking.setStatus(BookingStatus.CONFIRMED);

        event.setSeatsAvailable(
                event.getSeatsAvailable() - request.tickets()
        );

        return bookingMapper.toResponse(
                bookingRepository.save(booking)
        );
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> getMyBookings(String email) {

        return bookingRepository
                .findByUserEmailIgnoreCaseOrderByBookedAtDesc(email)
                .stream()
                .map(bookingMapper::toResponse)
                .toList();
    }
    @Transactional
    public BookingResponse cancelBooking(
            Long bookingId,
            String email
    ) {
        Booking booking = bookingRepository
                .findByIdForUpdate(bookingId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Booking not found")
                );

        if (!booking.getUser().getEmail().equalsIgnoreCase(email)) {
            throw new ForbiddenOperationException(
                    "You can only cancel your own bookings"
            );
        }

        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new IllegalArgumentException(
                    "Booking is already cancelled"
            );
        }

        Event event = eventRepository
                .findByIdForUpdate(booking.getEvent().getId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Event not found")
                );

        if (!event.getDateTime().isAfter(Instant.now())) {
            throw new IllegalArgumentException(
                    "Cannot cancel booking after the event has started"
            );
        }

        if (booking.getTickets() > Integer.MAX_VALUE
                - event.getSeatsAvailable()) {
            throw new IllegalArgumentException(
                    "Seat count exceeds maximum allowed limit"
            );
        }

        event.setSeatsAvailable(
                event.getSeatsAvailable() + booking.getTickets()
        );

        booking.setStatus(BookingStatus.CANCELLED);

        return bookingMapper.toResponse(booking);
    }
}