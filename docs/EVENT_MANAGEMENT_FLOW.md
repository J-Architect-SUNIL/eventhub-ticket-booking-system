# EventHub — Event management

## Create and update
```mermaid
flowchart TD
 A[Admin request] --> B[Security / ADMIN]
 B --> C[Validate EventRequest]
 C --> D{Update?}
 D -->|Yes| E[Find existing event or 404]
 D -->|No| F[Check code uniqueness]
 E --> G[Check code excluding current ID]
 F --> H{Duplicate?}
 G --> H
 H -->|Yes| I[409 Conflict]
 H -->|No| J[Mapper normalizes code and maps fields]
 J --> K[Repository save]
 K --> L[EventResponse / 201 create or 200 update]
```

Event code is trimmed and uppercased; repository checks ignore case. EventRequest validates nonblank fields, future datetime, nonnegative price and seats. Update uses full request fields. A stale absolute seat count in PUT can overwrite newer bookings unless additional coordination is implemented; verify before claiming full concurrency safety.

### Screenshot evidence

**Browser admin dashboard.**

![Admin Dashboard](screenshots/admin-dashboard.png)

**Browser create event form or successful creation.**

![Create Event](screenshots/create-event.png)

**Browser edited event and success state.**

![Update Event](screenshots/update-event.png)

## Upcoming events and search
```mermaid
flowchart TD
 A[Authenticated GET] --> B{Search endpoint?}
 B -->|No| C[Find dateTime after now]
 B -->|Yes| D[Bind EventSearchRequest]
 D --> E[Validate date and price ranges]
 E --> F[EventSpecification]
 F --> G[Combine optional predicates with AND]
 C --> H[Sort by dateTime ascending]
 G --> H
 H --> I[Map entities to response list]
 I --> J[200 JSON array]
```

Search filters: name and venue case-insensitive contains; category case-insensitive exact match; inclusive start/end dates and min/max prices. Upcoming condition always applies. Empty results return an empty array. JPA Specification avoids writing a repository method for every combination. Literal SQL wildcard escaping is not confirmed.

### Screenshot evidence

**Browser user dashboard with upcoming events.**

![User Dashboard](screenshots/user-dashboard.png)

**Browser filters and matching results.**

![Search Events](screenshots/search-events.png)

## Delete
The admin confirmation warns that deleting the event permanently deletes its associated bookings. On confirmation, the backend deletes dependent booking rows before deleting the event, within one transaction. This avoids foreign key violations. A failure during either deletion must roll back the transaction. The frontend mock mode also removes related bookings and updates event statistics.

```mermaid
flowchart TD
 A[Admin selects delete] --> B[Warn about permanent booking deletion]
 B --> C{Confirm?}
 C -->|No| D[No request]
 C -->|Yes| E[DELETE event endpoint / ADMIN]
 E --> F[Begin transaction and retrieve event]
 F --> G{Exists?}
 G -->|No| H[404 Not Found]
 G -->|Yes| I[Delete associated booking rows]
 I --> J[Delete event row]
 J --> K[Commit transaction]
 K --> L[204 No Content]
 L --> M[Refresh event list]
```

This is an application-managed dependent deletion policy, not a claim that the database uses ON DELETE CASCADE. Verify that the final implementation coordinates deletion with concurrent booking and cancellation.

### Screenshot evidence

**Browser deletion success or event removed.**

![Permanent deletion confirmation](screenshots/delete-event-confirmation.png)

![Delete Event](screenshots/delete-event.png)

## Add seats
```mermaid
flowchart TD
 A[ADMIN / POST add-seats] --> B[Validate positive integer]
 B --> C[Begin transaction]
 C --> D[Lock event row / find or 404]
 D --> E{Would integer overflow?}
 E -->|Yes| F[400 / rollback]
 E -->|No| G[Add seats to current count]
 G --> H[Persist and commit]
 H --> I[200 EventResponse]
```

Locking coordinates seat addition with booking and cancellation when all use the same event-row lock. Invalid requests must leave state unchanged. Test duplicate codes, missing IDs, range filters, invalid quantities, authorization and concurrent seat operations.

### Screenshot evidence

**Browser updated seat count after adding seats.**

![Add Seats](screenshots/add-seats.png)


> Documentation basis: development conversation and agreed implementation. Final repository and live behavior have not been independently audited. Verify configuration and test results before submission. Spring Boot is outside the assessment’s listed backend frameworks unless approved.
