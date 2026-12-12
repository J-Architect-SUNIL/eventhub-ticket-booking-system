package com.eventhub.backend.service;

import com.eventhub.backend.dto.request.EventRequest;
import com.eventhub.backend.dto.request.EventSearchRequest;
import com.eventhub.backend.dto.response.EventResponse;
import com.eventhub.backend.entity.Event;
import com.eventhub.backend.exception.ResourceAlreadyExistsException;
import com.eventhub.backend.exception.ResourceNotFoundException;
import com.eventhub.backend.mapper.EventMapper;
import com.eventhub.backend.repository.EventRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
public class EventService {

    private final EventRepository eventRepository;
    private final EventMapper eventMapper;

    public EventService(EventRepository eventRepository,
                        EventMapper eventMapper) {
        this.eventRepository = eventRepository;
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

        Event event = findEvent(id);

        eventRepository.delete(event);
    }

    private Event findEvent(Long id) {

        return eventRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Event not found"));
    }
    public List<EventResponse> searchEvents(
            EventSearchRequest request
    ) {
        throw new UnsupportedOperationException(
                "Event search not implemented"
        );
    }
}