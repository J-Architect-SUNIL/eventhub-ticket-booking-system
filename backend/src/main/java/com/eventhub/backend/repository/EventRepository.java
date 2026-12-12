package com.eventhub.backend.repository;

import com.eventhub.backend.entity.Event;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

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
}