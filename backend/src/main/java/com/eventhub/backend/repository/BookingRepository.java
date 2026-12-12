package com.eventhub.backend.repository;

import com.eventhub.backend.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BookingRepository
        extends JpaRepository<Booking, Long> {
    List<Booking> findByUserEmailIgnoreCaseOrderByBookedAtDesc(
            String email
    );
}