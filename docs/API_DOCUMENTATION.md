# EventHub — API documentation

The following Postman captures show successful requests. All use localhost:8080 except deletion, which uses the deployed Render backend.

## Registration

POST `/api/auth/register` — 201 Created. Response includes user ID, name, email and USER role.

![Registration](screenshots/api-register.png)

## Login

POST `/api/auth/login` — 200 OK. Response contains a token and user details.

![Login](screenshots/api-login.png)

## Create event

POST `/api/events` — 201 Created. Summer Music Festival is returned.

![Create event](screenshots/api-create-event.png)

## List events

GET `/api/events` — 200 OK. Response contains an event array.

![List events](screenshots/api-get-events.png)

## Search events

GET `/api/events/search` — 200 OK. Query filters return Summer Music Festival.

![Search events](screenshots/api-search-events.png)

## Update event

PUT `/api/events/{id}` — 200 OK. Updated event details are returned.

![Update event](screenshots/api-update-event.png)

## Delete event

DELETE `/api/events/1` on Render — 204 No Content. The response body is empty.

![Delete event](screenshots/api-delete-event.png)

## Add seats

POST `/api/events/1/add-seats` — 200 OK. Request adds 25 seats; response shows 110 available.

![Add seats](screenshots/api-add-seats.png)

## Book tickets

POST `/api/events/1/book` — 201 Created. Two tickets, total 690 and CONFIRMED status are shown.

![Book tickets](screenshots/api-book-tickets.png)

## My bookings

GET `/api/bookings/me` — 200 OK. Response contains booking records.

![My bookings](screenshots/api-my-bookings.png)

## Cancel booking

POST `/api/bookings/2/cancel` — 200 OK. Response shows CANCELLED status.

![Cancel booking](screenshots/api-cancel-booking.png)
