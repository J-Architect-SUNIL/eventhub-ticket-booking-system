package com.eventhub.backend.repository;

import com.eventhub.backend.entity.Booking;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface BookingRepository
        extends JpaRepository<Booking, Long> {
    boolean existsByEvent_Id(Long eventId);

    @EntityGraph(attributePaths = {"event", "user"})
    List<Booking> findByUserEmailIgnoreCaseOrderByBookedAtDesc(
            String email
    );
    @Query(
            value = "SELECT * FROM bookings WHERE id = :id FOR UPDATE",
            nativeQuery = true
    )
    Optional<Booking> findByIdForUpdate(@Param("id") Long id);
}