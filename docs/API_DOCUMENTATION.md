# EventHub — REST API contracts

Base URL: `https://eventhub-tdtk.onrender.com`. Local: `http://localhost:8080`. JSON requests use `Content-Type: application/json`. Protected requests use `Authorization: Bearer <token>`. Examples are illustrative, not captured responses.

| Method | Path | Access | Success |
|---|---|---|---|
| POST | /api/auth/register | Public | 201 UserResponse |
| POST | /api/auth/login | Public | 200 AuthResponse |
| POST | /api/events | ADMIN | 201 EventResponse |
| GET | /api/events | Authenticated | 200 EventResponse[] |
| GET | /api/events/search | Authenticated | 200 EventResponse[] |
| PUT | /api/events/{id} | ADMIN | 200 EventResponse |
| DELETE | /api/events/{id} | ADMIN | 204 no body |
| POST | /api/events/{id}/book | Authenticated | 201 BookingResponse |
| POST | /api/events/{id}/add-seats | ADMIN | 200 EventResponse |
| GET | /api/bookings/me | Authenticated | 200 BookingResponse[] |
| POST | /api/bookings/{id}/cancel | Owner | 200 BookingResponse |

## Authentication
Register body: `{"name":"Demo User","email":"demo@example.com","password":"ExamplePass123"}`. Returns `{"id":1,"name":"Demo User","email":"demo@example.com","role":"USER"}`. Invalid input 400; duplicate email 409. Login body: `{"email":"demo@example.com","password":"ExamplePass123"}`. Returns `{"token":"<signed JWT>","user":{...}}`, where user is the registration response shape. Invalid credentials 401; invalid fields 400.

### Screenshot evidence

**Postman POST /api/auth/register, 201; mask password.**

![Api Register](screenshots/api-register.png)

**Postman POST /api/auth/login, 200; mask password and token.**

![Api Login](screenshots/api-login.png)

## Events
POST and PUT accept the same full EventRequest:
```json
{"eventCode":"EV001","name":"Tech Summit","venue":"Convention Centre","category":"Conference","dateTime":"2027-06-01T10:00:00Z","ticketPrice":500.00,"seatsAvailable":100}
```
EventResponse adds numeric `id` to these fields. Date must be future at validation time; price nonnegative with at most two decimal places; seats nonnegative; text fields nonblank. Duplicate code 409; invalid input 400; missing update/delete target 404. GET lists future events sorted by date. DELETE returns 204 with no body after deleting all associated booking rows (including confirmed and cancelled bookings) and then the event in one transaction. This is permanent deletion, not cancellation. Missing event: 404; unauthenticated: 401; non-admin: 403. Existing bookings alone no longer cause 409.

Search example: `/api/events/search?name=tech&venue=centre&category=Conference&startDate=2027-01-01T00:00:00Z&endDate=2027-12-31T23:59:59Z&minPrice=100&maxPrice=1000`. All filters optional, combined with AND. Name and venue case-insensitive substring; category case-insensitive equality; date and price bounds inclusive. Invalid ranges 400. No matches returns `[]`.

Add seats body: `{"seats":50}`. Positive integer only; returns updated EventResponse. Invalid count/overflow 400; missing event 404.

### Screenshot evidence

**Postman POST /api/events, 201.**

![Api Create Event](screenshots/api-create-event.png)

**Postman GET /api/events, 200.**

![Api Get Events](screenshots/api-get-events.png)

**Postman GET /api/events/search with filters, 200.**

![Api Search Events](screenshots/api-search-events.png)

**Postman PUT /api/events/{id}, 200.**

![Api Update Event](screenshots/api-update-event.png)

**Postman DELETE /api/events/{id}, 204, using a disposable event that has bookings.**

![Api Delete Event](screenshots/api-delete-event.png)

**Postman POST /api/events/{id}/add-seats, 200.**

![Api Add Seats](screenshots/api-add-seats.png)

## Bookings
Book body: `{"tickets":2}`. Returns:
```json
{"id":10,"userId":1,"event":{"id":1,"eventCode":"EV001","name":"Tech Summit","venue":"Convention Centre","category":"Conference","dateTime":"2027-06-01T10:00:00Z","ticketPrice":500.00,"seatsAvailable":98},"tickets":2,"totalPrice":1000.00,"bookedAt":"2026-12-13T06:00:00Z","status":"CONFIRMED"}
```
Invalid quantity, insufficient seats or started event: 400; missing event/user: 404. User identity comes from JWT subject, not request body. Total price is captured at booking time.

GET /api/bookings/me returns the authenticated user's bookings, newest first, including cancelled bookings. No bookings: `[]`. Cancel requires no body; returns updated BookingResponse with CANCELLED status and restored seats. Wrong owner 403; already cancelled, started event or overflow 400; missing booking 404.

### Screenshot evidence

**Postman POST /api/events/{id}/book, 201.**

![Api Book Tickets](screenshots/api-book-tickets.png)

**Postman GET /api/bookings/me, 200.**

![Api My Bookings](screenshots/api-my-bookings.png)

**Postman POST /api/bookings/{id}/cancel, 200.**

![Api Cancel Booking](screenshots/api-cancel-booking.png)

## Errors
Application error example: `{"status":400,"message":"Insufficient seats available"}`. Validation example: `{"status":400,"message":"Validation failed","errors":{"tickets":"must be greater than 0"}}`. Protected endpoints return 401 for missing/invalid/expired token and 403 for insufficient role. Security filter error bodies may differ. Verify malformed JSON and fractional integer handling in deployed configuration.

> Documentation basis: development conversation and agreed implementation. Final repository and live behavior have not been independently audited. Verify configuration and test results before submission. Spring Boot is outside the assessment’s listed backend frameworks unless approved.
