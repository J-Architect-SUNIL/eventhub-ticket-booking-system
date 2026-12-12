package com.eventhub.backend.mapper;

import com.eventhub.backend.entity.Event;
import com.eventhub.backend.dto.request.EventRequest;
import com.eventhub.backend.dto.response.EventResponse;
import org.springframework.stereotype.Component;

@Component
public class EventMapper {

    public Event toEntity(EventRequest request) {
        Event event = new Event();
        updateEntity(event, request);
        return event;
    }

    public void updateEntity(Event event, EventRequest request) {
        event.setEventCode(request.eventCode().trim().toUpperCase(
                java.util.Locale.ROOT));
        event.setName(request.name());
        event.setVenue(request.venue());
        event.setCategory(request.category());
        event.setDateTime(request.dateTime());
        event.setTicketPrice(request.ticketPrice());
        event.setSeatsAvailable(request.seatsAvailable());
    }

    public EventResponse toResponse(Event event) {
        return new EventResponse(
                event.getId(),
                event.getEventCode(),
                event.getName(),
                event.getVenue(),
                event.getCategory(),
                event.getDateTime(),
                event.getTicketPrice(),
                event.getSeatsAvailable()
        );
    }
}