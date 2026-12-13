# EventHub — Booking management

## Book tickets
Requirement: positive integer count, enough available seats, future event, authenticated user, atomic seat deduction and booking persistence.

```mermaid
flowchart TD
 A[POST /api/events/id/book] --> B[JWT subject + validated tickets]
 B --> C[Begin transaction]
 C --> D[Lock event row]
 D --> E{Event exists and future?}
 E -->|No| X[404 or 400 / rollback]
 E -->|Yes| F{Enough seats?}
 F -->|No| X
 F -->|Yes| G[Find authenticated user]
 G --> H[Calculate BigDecimal total price]
 H --> I[Create CONFIRMED booking with timestamp]
 I --> J[Deduct available seats]
 J --> K[Save booking / JPA dirty checking]
 K --> L[Commit transaction]
 L --> M[201 BookingResponse]
```

Example: 100 seats, price 500, request 2 tickets → total 1000, seats 98. A subsequent price change does not change the booking total. Missing user also fails with 404.

### Screenshot evidence

**Browser ticket quantity selection.**

![Book Tickets](screenshots/book-tickets.png)

**Browser successful booking.**

![Booking Success](screenshots/booking-success.png)

**Postman rejected quantity exceeding available seats, 400.**

![Insufficient Seats](screenshots/insufficient-seats.png)

## My bookings
GET /api/bookings/me → extract email from JWT → repository filters by user email, newest first → map to BookingResponse → 200 array. Cancelled bookings remain visible; no user ID is accepted from the client. Entity graph was proposed to avoid repeated association queries.

### Screenshot evidence

**Browser own booking history.**

![My Bookings](screenshots/my-bookings.png)

## Cancellation
```mermaid
flowchart TD
 A[POST /api/bookings/id/cancel] --> B[Begin transaction / lock booking]
 B --> C{Booking exists?}
 C -->|No| X[404]
 C -->|Yes| D{Owner matches JWT?}
 D -->|No| Y[403]
 D -->|Yes| E{Already cancelled?}
 E -->|Yes| Z[400]
 E -->|No| F[Lock associated event]
 F --> G{Event future and no overflow?}
 G -->|No| Z
 G -->|Yes| H[Restore booked ticket count]
 H --> I[Set CANCELLED]
 I --> J[Commit via dirty checking]
 J --> K[200 BookingResponse]
```

Cancellation itself does not delete the booking. However, subsequent administrator deletion of the associated event permanently removes all its booking records, including cancelled bookings. Price and booking timestamp are preserved. A second cancellation is rejected without restoring seats twice. No administrator override of ownership is intended.

### Screenshot evidence

**Browser cancelled booking status.**

![Cancel Booking](screenshots/cancel-booking.png)

**Event seat count after cancellation; show corresponding before count if possible.**

![Restored Seats](screenshots/restored-seats.png)

## Concurrency design
```mermaid
sequenceDiagram
 participant A as Request A
 participant D as Event row
 participant B as Request B
 A->>D: SELECT FOR UPDATE
 B->>D: SELECT FOR UPDATE (wait)
 A->>D: Check seats, deduct, commit
 D-->>B: Lock acquired, read current seats
 B->>D: Recheck availability, commit or reject
```

The native locking query was proposed to resolve TiDB's rejection of Hibernate `FOR UPDATE OF e1_0`. Transactions hold locks until completion. Unit mocks cannot prove database locking. Verify using simultaneous requests against a dedicated test event; confirm total confirmed tickets never exceed initial seats, and double cancellation restores seats only once. Also verify event updates cannot overwrite concurrent seat changes. These are pending verification, not claimed passing tests.

## Effect of administrator event deletion
The booking history endpoint no longer returns records associated with a deleted event. This differs from user cancellation, which retains the record and restores seats. No refund or archival workflow is established. Separate post-deletion booking history evidence was not collected.


> Documentation basis: development conversation and agreed implementation. Final repository and live behavior have not been independently audited. Verify configuration and test results before submission. Spring Boot is outside the assessment’s listed backend frameworks unless approved.
