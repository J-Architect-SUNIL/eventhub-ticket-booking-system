package com.eventhub.backend.repository;

import com.eventhub.backend.entity.Event;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface EventRepository extends
        JpaRepository<Event, Long>,
        JpaSpecificationExecutor<Event> {

    boolean existsByEventCodeIgnoreCase(String eventCode);

    boolean existsByEventCodeIgnoreCaseAndIdNot(
            String eventCode, Long id
    );

    List<Event> findByDateTimeAfterOrderByDateTimeAsc(
            Instant dateTime
    );

    @Query(
            value = "SELECT * FROM events WHERE id = :id FOR UPDATE",
            nativeQuery = true
    )
    Optional<Event> findByIdForUpdate(@Param("id") Long id);
}