package com.eventhub.backend.service;

import com.eventhub.backend.dto.request.EventRequest;
import com.eventhub.backend.dto.response.EventResponse;
import com.eventhub.backend.mapper.EventMapper;
import com.eventhub.backend.repository.EventRepository;
import org.springframework.stereotype.Service;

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

    public EventResponse createEvent(EventRequest request) {
        throw new UnsupportedOperationException();
    }

    public List<EventResponse> getUpcomingEvents() {
        throw new UnsupportedOperationException();
    }

    public EventResponse updateEvent(Long id, EventRequest request) {
        throw new UnsupportedOperationException();
    }

    public void deleteEvent(Long id) {
        throw new UnsupportedOperationException();
    }
}