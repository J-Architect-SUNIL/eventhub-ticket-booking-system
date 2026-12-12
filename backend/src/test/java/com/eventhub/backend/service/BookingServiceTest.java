package com.eventhub.backend.service;

import com.eventhub.backend.dto.request.BookingRequest;
import com.eventhub.backend.dto.response.BookingResponse;
import com.eventhub.backend.entity.*;
import com.eventhub.backend.enums.BookingStatus;
import com.eventhub.backend.exception.ResourceNotFoundException;
import com.eventhub.backend.mapper.BookingMapper;
import com.eventhub.backend.repository.*;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BookingServiceTest {

    @Mock
    private BookingRepository bookingRepository;

    @Mock
    private EventRepository eventRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private BookingMapper bookingMapper;

    @InjectMocks
    private BookingService bookingService;

    private Event event;
    private User user;

    private final String email = "user@example.com";

    @BeforeEach
    void setUp() {

        event = new Event();
        event.setId(1L);
        event.setSeatsAvailable(100);
        event.setTicketPrice(new BigDecimal("500.00"));
        event.setDateTime(
                Instant.now().plusSeconds(86400)
        );

        user = new User();
        user.setId(1L);
        user.setEmail(email);
    }

    private void mockEventAndUser() {

        when(eventRepository.findByIdForUpdate(1L))
                .thenReturn(Optional.of(event));

        when(userRepository.findByEmailIgnoreCase(email))
                .thenReturn(Optional.of(user));
    }

    @Test
    void shouldBookTicketsSuccessfully() {

        mockEventAndUser();

        when(bookingRepository.save(any(Booking.class)))
                .thenAnswer(invocation ->
                        invocation.getArgument(0)
                );

        when(bookingMapper.toResponse(any(Booking.class)))
                .thenAnswer(invocation -> {
                    Booking booking = invocation.getArgument(0);

                    return new BookingResponse(
                            booking.getId(),
                            booking.getUser().getId(),
                            null,
                            booking.getTickets(),
                            booking.getTotalPrice(),
                            booking.getBookedAt(),
                            booking.getStatus()
                    );
                });

        BookingResponse response =
                bookingService.bookTickets(
                        1L, email, new BookingRequest(2)
                );

        assertEquals(98, event.getSeatsAvailable());
        assertEquals(2, response.tickets());

        assertEquals(
                new BigDecimal("1000.00"),
                response.totalPrice()
        );

        assertEquals(
                BookingStatus.CONFIRMED,
                response.status()
        );

        ArgumentCaptor<Booking> captor =
                ArgumentCaptor.forClass(Booking.class);

        verify(bookingRepository).save(captor.capture());

        Booking savedBooking = captor.getValue();

        assertEquals(user, savedBooking.getUser());
        assertEquals(event, savedBooking.getEvent());
        assertNotNull(savedBooking.getBookedAt());
    }

    @Test
    void shouldRejectZeroTickets() {

        assertThrows(
                IllegalArgumentException.class,
                () -> bookingService.bookTickets(
                        1L, email, new BookingRequest(0)
                )
        );

        verifyNoInteractions(
                eventRepository, bookingRepository
        );
    }

    @Test
    void shouldRejectNegativeTickets() {

        assertThrows(
                IllegalArgumentException.class,
                () -> bookingService.bookTickets(
                        1L, email, new BookingRequest(-2)
                )
        );

        verifyNoInteractions(
                eventRepository, bookingRepository
        );
    }

    @Test
    void shouldRejectNullTickets() {

        assertThrows(
                IllegalArgumentException.class,
                () -> bookingService.bookTickets(
                        1L, email, new BookingRequest(null)
                )
        );

        verifyNoInteractions(
                eventRepository, bookingRepository
        );
    }

    @Test
    void shouldRejectInsufficientSeats() {

        when(eventRepository.findByIdForUpdate(1L))
                .thenReturn(Optional.of(event));

        assertThrows(
                IllegalArgumentException.class,
                () -> bookingService.bookTickets(
                        1L, email, new BookingRequest(101)
                )
        );

        assertEquals(100, event.getSeatsAvailable());

        verifyNoInteractions(bookingRepository);
    }

    @Test
    void shouldRejectSoldOutEvent() {

        event.setSeatsAvailable(0);

        when(eventRepository.findByIdForUpdate(1L))
                .thenReturn(Optional.of(event));

        assertThrows(
                IllegalArgumentException.class,
                () -> bookingService.bookTickets(
                        1L, email, new BookingRequest(1)
                )
        );

        assertEquals(0, event.getSeatsAvailable());

        verifyNoInteractions(bookingRepository);
    }

    @Test
    void shouldRejectPastEventBooking() {

        event.setDateTime(
                Instant.now().minusSeconds(3600)
        );

        when(eventRepository.findByIdForUpdate(1L))
                .thenReturn(Optional.of(event));

        assertThrows(
                IllegalArgumentException.class,
                () -> bookingService.bookTickets(
                        1L, email, new BookingRequest(2)
                )
        );

        assertEquals(100, event.getSeatsAvailable());

        verifyNoInteractions(bookingRepository);
    }

    @Test
    void shouldRejectNonExistingEvent() {

        when(eventRepository.findByIdForUpdate(999L))
                .thenReturn(Optional.empty());

        assertThrows(
                ResourceNotFoundException.class,
                () -> bookingService.bookTickets(
                        999L, email, new BookingRequest(2)
                )
        );

        verifyNoInteractions(bookingRepository);
    }

    @Test
    void shouldRejectNonExistingUser() {

        when(eventRepository.findByIdForUpdate(1L))
                .thenReturn(Optional.of(event));

        when(userRepository.findByEmailIgnoreCase(email))
                .thenReturn(Optional.empty());

        assertThrows(
                ResourceNotFoundException.class,
                () -> bookingService.bookTickets(
                        1L, email, new BookingRequest(2)
                )
        );

        assertEquals(100, event.getSeatsAvailable());

        verifyNoInteractions(bookingRepository);
    }

    @Test
    void shouldAllowBookingAllAvailableSeats() {

        mockEventAndUser();

        when(bookingRepository.save(any(Booking.class)))
                .thenAnswer(invocation ->
                        invocation.getArgument(0)
                );

        bookingService.bookTickets(
                1L, email, new BookingRequest(100)
        );

        assertEquals(0, event.getSeatsAvailable());

        verify(bookingRepository)
                .save(any(Booking.class));
    }
}