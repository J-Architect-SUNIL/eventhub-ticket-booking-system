# EventHub — Database design

## Requirement
Persist users, events and bookings across application restarts. TiDB Cloud provides MySQL-compatible connectivity through the MySQL JDBC driver. Hibernate maps entities to relational tables.

```mermaid
erDiagram
 USERS ||--o{ BOOKINGS : makes
 EVENTS ||--o{ BOOKINGS : receives
 USERS {
  bigint id PK
  string name
  string email UK
  string password
  string role
 }
 EVENTS {
  bigint id PK
  string event_code UK
  string name
  string venue
  string category
  datetime date_time
  decimal ticket_price
  int seats_available
 }
 BOOKINGS {
  bigint id PK
  bigint user_id FK
  bigint event_id FK
  int tickets
  decimal total_price
  datetime booked_at
  string status
 }
```

| Entity | Design |
|---|---|
| User | Generated Long ID, unique email, BCrypt hash, USER/ADMIN role |
| Event | Generated Long ID, unique normalized code, Instant dateTime, BigDecimal price (12,2), integer seats |
| Booking | Generated Long ID, mandatory many-to-one user/event, ticket count, BigDecimal total (22,2), Instant timestamp, CONFIRMED/CANCELLED |

Booking stores the price total at purchase time rather than recalculating from the current event price. User/event associations are lazy; booking history uses an entity graph to fetch related data in the proposed implementation. The diagram represents logical schema, not an inspected database dump.

### Screenshot evidence

**TiDB users table column structure, no password hashes.**

![Users Table](screenshots/users-table.png)

**TiDB events table column structure.**

![Events Table](screenshots/events-table.png)

**TiDB bookings table column structure and foreign keys.**

![Bookings Table](screenshots/bookings-table.png)

## Persistence flow
```mermaid
flowchart TD
 S[Transactional service] --> R[Repository]
 R --> H[Hibernate]
 H --> J[JDBC connection pool]
 J --> D[(TiDB)]
```

## Consistency
Unique constraints back up service duplicate checks. Foreign keys maintain relationships. Booking and cancellation update seats and booking state in one transaction. Native `SELECT * FROM events WHERE id = :id FOR UPDATE` was proposed after TiDB rejected Hibernate's alias-based locking SQL; equivalent booking-row lock protects cancellation. Confirm final query and concurrency behavior. Event update/delete must also coordinate with seat mutations; the latest deletion policy removes all dependent booking rows before the event in the same transaction. This preserves referential integrity but permanently removes booking history for that event; no database-level cascade is assumed. `ddl-auto=update` was used during development; managed migrations would be preferable for production.

## Event deletion evidence
Use a disposable event with bookings. Run the following read-only queries before and after deleting the event through the API (replace 123 with the actual event ID):

```sql
SELECT COUNT(*) AS event_count FROM events WHERE id = 123;
SELECT COUNT(*) AS booking_count FROM bookings WHERE event_id = 123;
```

Expected before: one event and at least one booking. Expected after: both counts zero. Separate before/after database screenshots were not collected.


> Documentation basis: development conversation and agreed implementation. Final repository and live behavior have not been independently audited. Verify configuration and test results before submission. Spring Boot is outside the assessment’s listed backend frameworks unless approved.
