package com.eventhub.backend.controller;

import com.eventhub.backend.dto.request.AddSeatsRequest;
import com.eventhub.backend.dto.request.EventRequest;
import com.eventhub.backend.dto.request.EventSearchRequest;
import com.eventhub.backend.dto.response.EventResponse;
import com.eventhub.backend.service.EventService;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/events")
public class EventController {

    private final EventService eventService;

    public EventController(EventService eventService) {
        this.eventService = eventService;
    }

    @PostMapping
    public ResponseEntity<EventResponse> createEvent(
            @Valid @RequestBody EventRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(eventService.createEvent(request));
    }

    @GetMapping
    public ResponseEntity<List<EventResponse>> getUpcomingEvents() {

        return ResponseEntity.ok(eventService.getUpcomingEvents());
    }

    @PutMapping("/{id}")
    public ResponseEntity<EventResponse> updateEvent(
            @PathVariable Long id,
            @Valid @RequestBody EventRequest request) {

        return ResponseEntity.ok(
                eventService.updateEvent(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteEvent(@PathVariable Long id) {

        eventService.deleteEvent(id);

        return ResponseEntity.noContent().build();
    }

    @GetMapping("/search")
    public ResponseEntity<List<EventResponse>> searchEvents(
            @ModelAttribute EventSearchRequest request
    ) {
        return ResponseEntity.ok(
                eventService.searchEvents(request)
        );
    }

    @PostMapping("/{id}/add-seats")
    public ResponseEntity<EventResponse> addSeats(
            @PathVariable Long id,
            @Valid @RequestBody AddSeatsRequest request
    ) {
        return ResponseEntity.ok(
                eventService.addSeats(id, request)
        );
    }
}