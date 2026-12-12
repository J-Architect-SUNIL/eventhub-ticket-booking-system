# EventHub – React + Tailwind frontend

```bash
npm install
npm run dev     # http://localhost:5173
npm test        # unit + page tests
```
During local development, the frontend uses `http://localhost:8080` by default. Set `VITE_API_URL` to override it; in tests and production builds without that variable, the API modules use delayed mock requests against `src/api/mockData.js`. Login and dashboard records, like event records, go through the API and service layers in either mode.

## API contract

When using the real backend (the local development default or `VITE_API_URL`), the frontend calls:

- `GET /api/events` → event DTO array; public landing requests use `?limit=10`, while signed-in pages request all events
- `GET /api/categories` → `{ id, name }` category array
- `POST /api/auth/login` with `{ email, password }` → `{ token, user: { id, name, email, role } }`
- `POST /api/auth/register` with `{ name, email, password }` → `{ id, name, email, role }`
- `GET /api/users/me/dashboard` → `{ bookings: [{ id, tickets, status, event }], savedEvents: [event], eventsAttended }`
- `GET /api/admin/dashboard` → `{ metrics: { activeEvents, ticketBookings, registeredUsers, grossTicketSales }, events: [{ id, name, venue, category, startsAt, price, seatsAvailable, bookings, capacity, status }] }`
- `POST /api/bookings` with `{ eventId, quantity }` → created booking
- `POST /api/bookings/{id}/cancel` → cancellation result
- `POST /api/admin/events` with event fields → created event
- `PUT /api/admin/events/{id}` with event fields → updated event
- `DELETE /api/admin/events/{id}` → deletion result
- `POST /api/admin/events/{id}/seats` with `{ quantity }` → updated event capacity

An `event` in the user dashboard contains `{ id, name, venue, category, startsAt, price }`. Authenticated requests send the returned token as a Bearer token. The authenticated user and token are kept in `sessionStorage` until sign-out or the tab session ends. The mock registration is held in memory for the current page session only. Demo-account credentials are exposed only by the mock API and are not displayed when using a real backend.

The event list applies date and price bounds client-side to fetched event records. Past events remain in the list and cannot be booked. Booking and cancellation update the mock inventory/dashboard in mock mode; real deployments must enforce seat counts and authorization on the backend.

The repository does not include a backend server. Configure `VITE_API_URL` for your backend and implement the endpoints above to switch from mock responses to real records. Static category icon/tint mappings and marketing copy remain frontend presentation configuration, not business records.

## Data flow

Pages and dashboard components use hooks, hooks call services for loading/error state, services map backend DTOs for the UI, and API modules handle HTTP requests or mock responses. Components receive records through props or hooks; they do not contain account, booking, event performance, or authentication datasets.

## Where to change a feature

- Event cards, ticket quantity, and date/price controls: [`src/components/landing/EventsSection.jsx`](./src/components/landing/EventsSection.jsx)
- Event loading, filters, and status rules: [`src/hooks/useEvents.js`](./src/hooks/useEvents.js) and [`src/services/eventService.js`](./src/services/eventService.js)
- Booking and cancellation: [`src/components/user/UserBookings.jsx`](./src/components/user/UserBookings.jsx) and [`src/api/bookingsApi.js`](./src/api/bookingsApi.js)
- Saved-event cards: [`src/components/user/SavedEvents.jsx`](./src/components/user/SavedEvents.jsx)
- Admin actions: [`src/components/admin/AdminDashboard.jsx`](./src/components/admin/AdminDashboard.jsx); form and table UI: [`AdminEventForm.jsx`](./src/components/admin/AdminEventForm.jsx) and [`AdminEventTable.jsx`](./src/components/admin/AdminEventTable.jsx)
- Mock records used when no backend URL is configured: [`src/api/mockData.js`](./src/api/mockData.js)

To add another API-backed feature, start with the UI component, add a named service function for its behavior, then add the HTTP/mock request in the relevant API module.
