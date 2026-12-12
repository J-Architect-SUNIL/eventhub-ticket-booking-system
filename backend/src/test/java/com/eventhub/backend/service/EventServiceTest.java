package com.eventhub.backend.service;

import com.eventhub.backend.dto.request.EventRequest;
import com.eventhub.backend.dto.request.EventSearchRequest;
import com.eventhub.backend.dto.response.EventResponse;
import com.eventhub.backend.entity.Event;
import com.eventhub.backend.exception.*;
import com.eventhub.backend.mapper.EventMapper;
import com.eventhub.backend.repository.EventRepository;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class EventServiceTest {

    @Mock
    private EventRepository eventRepository;

    @Spy
    private EventMapper eventMapper = new EventMapper();

    @InjectMocks
    private EventService eventService;

    private EventRequest request() {
        return new EventRequest(
                "EV001",
                "Music Festival",
                "Hyderabad",
                "concert",
                Instant.now().plusSeconds(86400),
                new BigDecimal("799.00"),
                100
        );
    }

    @Test
    void shouldCreateEvent() {

        EventRequest request = request();

        when(eventRepository.save(any(Event.class)))
                .thenAnswer(invocation -> {
                    Event event = invocation.getArgument(0);
                    event.setId(1L);
                    return event;
                });

        EventResponse response = eventService.createEvent(request);

        assertEquals(1L, response.id());
        assertEquals("EV001", response.eventCode());
        assertEquals(100, response.seatsAvailable());
    }

    @Test
    void shouldRejectDuplicateEventCode() {

        when(eventRepository.existsByEventCodeIgnoreCase("EV001"))
                .thenReturn(true);

        assertThrows(
                ResourceAlreadyExistsException.class,
                () -> eventService.createEvent(request())
        );

        verify(eventRepository, never()).save(any());
    }

    @Test
    void shouldReturnUpcomingEvents() {

        Event event = eventMapper.toEntity(request());

        when(eventRepository.findByDateTimeAfterOrderByDateTimeAsc(
                any(Instant.class)))
                .thenReturn(List.of(event));

        assertEquals(1, eventService.getUpcomingEvents().size());
    }

    @Test
    void shouldUpdateEvent() {

        Event event = eventMapper.toEntity(request());
        event.setId(1L);

        when(eventRepository.findById(1L))
                .thenReturn(Optional.of(event));

        when(eventRepository.save(event)).thenReturn(event);

        EventResponse response =
                eventService.updateEvent(1L, request());

        assertEquals(1L, response.id());
        assertEquals("Music Festival", response.name());
    }

    @Test
    void shouldRejectDuplicateCodeDuringUpdate() {

        Event event = eventMapper.toEntity(request());

        when(eventRepository.findById(1L))
                .thenReturn(Optional.of(event));

        when(eventRepository
                .existsByEventCodeIgnoreCaseAndIdNot("EV001", 1L))
                .thenReturn(true);

        assertThrows(
                ResourceAlreadyExistsException.class,
                () -> eventService.updateEvent(1L, request())
        );

        verify(eventRepository, never()).save(any());
    }

    @Test
    void shouldDeleteEvent() {

        Event event = new Event();

        when(eventRepository.findById(1L))
                .thenReturn(Optional.of(event));

        eventService.deleteEvent(1L);

        verify(eventRepository).delete(event);
    }

    @Test
    void shouldRejectDeletionOfMissingEvent() {

        when(eventRepository.findById(99L))
                .thenReturn(Optional.empty());

        assertThrows(
                ResourceNotFoundException.class,
                () -> eventService.deleteEvent(99L)
        );
    }
    @Test
    void shouldSearchEventsSuccessfully() {

        EventSearchRequest request = new EventSearchRequest(
                "Music",
                null,
                null,
                null,
                null,
                null,
                null
        );

        Event event = new Event();

        EventResponse response = new EventResponse(
                1L,
                "EVT001",
                "Music Festival",
                "Hyderabad",
                "Concert",
                Instant.now().plusSeconds(86400),
                new BigDecimal("500.00"),
                100
        );

        when(eventRepository.findAll(
                ArgumentMatchers.<Specification<Event>>any(),
                any(Sort.class)
        )).thenReturn(List.of(event));

        when(eventMapper.toResponse(event))
                .thenReturn(response);

        List<EventResponse> result =
                eventService.searchEvents(request);

        assertEquals(1, result.size());
        assertEquals("Music Festival", result.get(0).name());
    }
    @Test
    void shouldReturnEmptyListWhenNoEventsMatch() {

        EventSearchRequest request = new EventSearchRequest(
                "Unknown Event",
                null,
                null,
                null,
                null,
                null,
                null
        );

        when(eventRepository.findAll(
                ArgumentMatchers.<Specification<Event>>any(),
                any(Sort.class)
        )).thenReturn(List.of());

        List<EventResponse> result =
                eventService.searchEvents(request);

        assertTrue(result.isEmpty());
    }
    @Test
    void shouldAllowSearchWithoutFilters() {

        EventSearchRequest request = new EventSearchRequest(
                null, null, null, null,
                null, null, null
        );

        when(eventRepository.findAll(
                ArgumentMatchers.<Specification<Event>>any(),
                any(Sort.class)
        )).thenReturn(List.of());

        assertDoesNotThrow(
                () -> eventService.searchEvents(request)
        );

        verify(eventRepository).findAll(
                ArgumentMatchers.<Specification<Event>>any(),
                any(Sort.class)
        );
    }
}