package com.eventhub.backend.service;

import com.eventhub.backend.dto.request.BookingRequest;
import com.eventhub.backend.dto.response.BookingResponse;
import com.eventhub.backend.entity.*;
import com.eventhub.backend.enums.BookingStatus;
import com.eventhub.backend.exception.ForbiddenOperationException;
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
import java.util.List;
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
    @Test
    void shouldReturnMyBookings() {

        Booking booking = new Booking();
        booking.setId(1L);
        booking.setUser(user);
        booking.setEvent(event);
        booking.setTickets(2);
        booking.setTotalPrice(new BigDecimal("1000.00"));
        booking.setBookedAt(Instant.now());
        booking.setStatus(BookingStatus.CONFIRMED);

        BookingResponse response = new BookingResponse(
                1L,
                user.getId(),
                null,
                2,
                new BigDecimal("1000.00"),
                booking.getBookedAt(),
                BookingStatus.CONFIRMED
        );

        when(bookingRepository
                .findByUserEmailIgnoreCaseOrderByBookedAtDesc(email))
                .thenReturn(List.of(booking));

        when(bookingMapper.toResponse(booking))
                .thenReturn(response);

        List<BookingResponse> result =
                bookingService.getMyBookings(email);

        assertEquals(1, result.size());
        assertEquals(1L, result.get(0).id());
        assertEquals(2, result.get(0).tickets());
        assertEquals(user.getId(), result.get(0).userId());
    }
    @Test
    void shouldReturnEmptyListWhenUserHasNoBookings() {

        when(bookingRepository
                .findByUserEmailIgnoreCaseOrderByBookedAtDesc(email))
                .thenReturn(List.of());

        List<BookingResponse> result =
                bookingService.getMyBookings(email);

        assertTrue(result.isEmpty());

        verifyNoInteractions(bookingMapper);
    }
    @Test
    void shouldRetrieveOnlyAuthenticatedUserBookings() {

        when(bookingRepository
                .findByUserEmailIgnoreCaseOrderByBookedAtDesc(email))
                .thenReturn(List.of());

        bookingService.getMyBookings(email);

        verify(bookingRepository)
                .findByUserEmailIgnoreCaseOrderByBookedAtDesc(email);

        verifyNoMoreInteractions(bookingRepository);
    }
    @Test
    void shouldIncludeCancelledBookings() {

        Booking booking = new Booking();
        booking.setId(1L);
        booking.setStatus(BookingStatus.CANCELLED);

        BookingResponse response = new BookingResponse(
                1L,
                user.getId(),
                null,
                2,
                new BigDecimal("1000.00"),
                Instant.now(),
                BookingStatus.CANCELLED
        );

        when(bookingRepository
                .findByUserEmailIgnoreCaseOrderByBookedAtDesc(email))
                .thenReturn(List.of(booking));

        when(bookingMapper.toResponse(booking))
                .thenReturn(response);

        List<BookingResponse> result =
                bookingService.getMyBookings(email);

        assertEquals(1, result.size());

        assertEquals(
                BookingStatus.CANCELLED,
                result.get(0).status()
        );
    }
    private Booking createConfirmedBooking() {

        Booking booking = new Booking();

        booking.setId(1L);
        booking.setUser(user);
        booking.setEvent(event);
        booking.setTickets(2);
        booking.setTotalPrice(new BigDecimal("1000.00"));
        booking.setBookedAt(Instant.now());
        booking.setStatus(BookingStatus.CONFIRMED);

        event.setSeatsAvailable(98);

        return booking;
    }
    @Test
    void shouldCancelBookingSuccessfully() {

        Booking booking = createConfirmedBooking();

        when(bookingRepository.findByIdForUpdate(1L))
                .thenReturn(Optional.of(booking));

        when(eventRepository.findByIdForUpdate(1L))
                .thenReturn(Optional.of(event));

        when(bookingMapper.toResponse(booking))
                .thenAnswer(invocation -> new BookingResponse(
                        booking.getId(),
                        user.getId(),
                        null,
                        booking.getTickets(),
                        booking.getTotalPrice(),
                        booking.getBookedAt(),
                        booking.getStatus()
                ));

        BookingResponse response =
                bookingService.cancelBooking(1L, email);

        assertEquals(
                BookingStatus.CANCELLED,
                booking.getStatus()
        );

        assertEquals(100, event.getSeatsAvailable());

        assertEquals(
                BookingStatus.CANCELLED,
                response.status()
        );

        assertEquals(
                new BigDecimal("1000.00"),
                booking.getTotalPrice()
        );

        verify(bookingRepository, never())
                .delete(any(Booking.class));
    }
    @Test
    void shouldRejectCancellationByAnotherUser() {

        Booking booking = createConfirmedBooking();

        when(bookingRepository.findByIdForUpdate(1L))
                .thenReturn(Optional.of(booking));

        assertThrows(
                ForbiddenOperationException.class,
                () -> bookingService.cancelBooking(
                        1L, "another@example.com"
                )
        );

        assertEquals(
                BookingStatus.CONFIRMED,
                booking.getStatus()
        );

        assertEquals(98, event.getSeatsAvailable());

        verifyNoInteractions(eventRepository);
    }
    @Test
    void shouldRejectAlreadyCancelledBooking() {

        Booking booking = createConfirmedBooking();

        booking.setStatus(BookingStatus.CANCELLED);
        event.setSeatsAvailable(100);

        when(bookingRepository.findByIdForUpdate(1L))
                .thenReturn(Optional.of(booking));

        assertThrows(
                IllegalArgumentException.class,
                () -> bookingService.cancelBooking(1L, email)
        );

        assertEquals(100, event.getSeatsAvailable());

        verifyNoInteractions(eventRepository);
    }
    @Test
    void shouldRejectCancellationAfterEventStarts() {

        Booking booking = createConfirmedBooking();

        event.setDateTime(
                Instant.now().minusSeconds(3600)
        );

        when(bookingRepository.findByIdForUpdate(1L))
                .thenReturn(Optional.of(booking));

        when(eventRepository.findByIdForUpdate(1L))
                .thenReturn(Optional.of(event));

        assertThrows(
                IllegalArgumentException.class,
                () -> bookingService.cancelBooking(1L, email)
        );

        assertEquals(
                BookingStatus.CONFIRMED,
                booking.getStatus()
        );

        assertEquals(98, event.getSeatsAvailable());
    }
    @Test
    void shouldRejectCancellationOfNonExistingBooking() {

        when(bookingRepository.findByIdForUpdate(999L))
                .thenReturn(Optional.empty());

        assertThrows(
                ResourceNotFoundException.class,
                () -> bookingService.cancelBooking(999L, email)
        );

        verifyNoInteractions(eventRepository);
    }
    @Test
    void shouldRejectCancellationWhenSeatCountOverflows() {

        Booking booking = createConfirmedBooking();

        event.setSeatsAvailable(Integer.MAX_VALUE);

        when(bookingRepository.findByIdForUpdate(1L))
                .thenReturn(Optional.of(booking));

        when(eventRepository.findByIdForUpdate(1L))
                .thenReturn(Optional.of(event));

        assertThrows(
                IllegalArgumentException.class,
                () -> bookingService.cancelBooking(1L, email)
        );

        assertEquals(
                Integer.MAX_VALUE,
                event.getSeatsAvailable()
        );

        assertEquals(
                BookingStatus.CONFIRMED,
                booking.getStatus()
        );
    }
}