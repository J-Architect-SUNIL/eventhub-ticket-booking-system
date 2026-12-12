package com.eventhub.backend.repository;

import com.eventhub.backend.entity.Event;
import jakarta.persistence.LockModeType;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;

public interface EventRepository extends
        JpaRepository<Event, Long>,
        JpaSpecificationExecutor<Event> {

    boolean existsByEventCodeIgnoreCase(String eventCode);

    boolean existsByEventCodeIgnoreCaseAndIdNot(
            String eventCode, Long id);

    List<Event> findByDateTimeAfterOrderByDateTimeAsc(
            Instant dateTime);


    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT e FROM Event e WHERE e.id = :id")
    Optional<Event> findByIdForUpdate(@Param("id") Long id);
}