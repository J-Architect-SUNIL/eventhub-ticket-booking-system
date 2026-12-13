package com.eventhub.backend.service;

import com.eventhub.backend.dto.request.AddSeatsRequest;
import com.eventhub.backend.dto.request.EventRequest;
import com.eventhub.backend.dto.request.EventSearchRequest;
import com.eventhub.backend.dto.response.EventResponse;
import com.eventhub.backend.entity.Event;
import com.eventhub.backend.repository.BookingRepository;
import com.eventhub.backend.exception.ResourceAlreadyExistsException;
import com.eventhub.backend.exception.ResourceNotFoundException;
import com.eventhub.backend.mapper.EventMapper;
import com.eventhub.backend.repository.EventRepository;
import com.eventhub.backend.specification.EventSpecification;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
public class EventService {

    private final EventRepository eventRepository;
    private final BookingRepository bookingRepository;
    private final EventMapper eventMapper;

    public EventService(EventRepository eventRepository,
                        BookingRepository bookingRepository,
                        EventMapper eventMapper) {
        this.eventRepository = eventRepository;
        this.bookingRepository = bookingRepository;
        this.eventMapper = eventMapper;
    }


    @Transactional
    public EventResponse createEvent(EventRequest request) {

        String code = request.eventCode().trim();

        if (eventRepository.existsByEventCodeIgnoreCase(code)) {
            throw new ResourceAlreadyExistsException(
                    "Event code already exists");
        }

        Event event = eventMapper.toEntity(request);

        return eventMapper.toResponse(eventRepository.save(event));
    }

    @Transactional(readOnly = true)
    public List<EventResponse> getUpcomingEvents() {

        return eventRepository
                .findByDateTimeAfterOrderByDateTimeAsc(Instant.now())
                .stream()
                .map(eventMapper::toResponse)
                .toList();
    }

    @Transactional
    public EventResponse updateEvent(Long id, EventRequest request) {

        Event event = findEvent(id);

        if (eventRepository.existsByEventCodeIgnoreCaseAndIdNot(
                request.eventCode().trim(), id)) {

            throw new ResourceAlreadyExistsException(
                    "Event code already exists");
        }

        eventMapper.updateEntity(event, request);

        return eventMapper.toResponse(eventRepository.save(event));
    }

    @Transactional
    public void deleteEvent(Long id) {

        Event event = eventRepository.findByIdForUpdate(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Event not found"));

        if (bookingRepository.existsByEvent_Id(id)) {
            throw new ResourceAlreadyExistsException(
                    "Events with bookings cannot be deleted");
        }

        eventRepository.delete(event);
    }



    private Event findEvent(Long id) {

        return eventRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Event not found"));
    }

    @Transactional(readOnly = true)
    public List<EventResponse> searchEvents(
            EventSearchRequest request
    ) {
        validateSearchRequest(request);

        return eventRepository.findAll(
                        EventSpecification.search(request),
                        Sort.by(Sort.Direction.ASC, "dateTime")
                )
                .stream()
                .map(eventMapper::toResponse)
                .toList();
    }
    private void validateSearchRequest(EventSearchRequest request) {

        if (request.startDate() != null
                && request.endDate() != null
                && request.startDate().isAfter(request.endDate())) {

            throw new IllegalArgumentException(
                    "Start date cannot be after end date"
            );
        }

        if (request.minPrice() != null
                && request.minPrice().signum() < 0) {

            throw new IllegalArgumentException(
                    "Minimum price cannot be negative"
            );
        }

        if (request.maxPrice() != null
                && request.maxPrice().signum() < 0) {

            throw new IllegalArgumentException(
                    "Maximum price cannot be negative"
            );
        }

        if (request.minPrice() != null
                && request.maxPrice() != null
                && request.minPrice().compareTo(request.maxPrice()) > 0) {

            throw new IllegalArgumentException(
                    "Minimum price cannot exceed maximum price"
            );
        }
    }

    @Transactional
    public EventResponse addSeats(
            Long id,
            AddSeatsRequest request
    ) {
        if (request.seats() == null || request.seats() <= 0) {
            throw new IllegalArgumentException(
                    "Seats must be greater than zero"
            );
        }

        Event event = eventRepository.findByIdForUpdate(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Event not found")
                );

        if (request.seats() > Integer.MAX_VALUE
                - event.getSeatsAvailable()) {

            throw new IllegalArgumentException(
                    "Seat count exceeds maximum allowed limit"
            );
        }

        event.setSeatsAvailable(
                event.getSeatsAvailable() + request.seats()
        );

        return eventMapper.toResponse(
                eventRepository.save(event)
        );
    }
}