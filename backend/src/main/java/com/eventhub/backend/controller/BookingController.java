package com.eventhub.backend.controller;

import com.eventhub.backend.dto.request.BookingRequest;
import com.eventhub.backend.dto.response.BookingResponse;
import com.eventhub.backend.service.BookingService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PostMapping("/events/{id}/book")
    public ResponseEntity<BookingResponse> bookTickets(
            @PathVariable Long id,
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody BookingRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(bookingService.bookTickets(
                        id,
                        jwt.getSubject(),
                        request
                ));
    }
    @GetMapping("/bookings/me")
    public ResponseEntity<List<BookingResponse>> getMyBookings(
            @AuthenticationPrincipal Jwt jwt
    ) {
        return ResponseEntity.ok(
                bookingService.getMyBookings(jwt.getSubject())
        );
    }
    @PostMapping("/bookings/{id}/cancel")
    public ResponseEntity<BookingResponse> cancelBooking(
            @PathVariable Long id,
            @AuthenticationPrincipal Jwt jwt
    ) {
        return ResponseEntity.ok(
                bookingService.cancelBooking(
                        id,
                        jwt.getSubject()
                )
        );
    }
}