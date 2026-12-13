# EventHub – React + Tailwind frontend

```bash
npm install
npm run dev     # http://localhost:5173
npm test        # unit + page tests
```
During local development, the frontend uses `http://localhost:8080` by default. Set `VITE_API_URL` to override it; in tests and production builds without that variable, the API modules use delayed mock requests against `src/api/mockData.js`. Login and dashboard records, like event records, go through the API and service layers in either mode.

## API contract

When using the real backend (the local development default or `VITE_API_URL`), the frontend calls:

- `GET /api/events/search` with a USER or ADMIN Bearer token → upcoming event DTO array; supports `name`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, and `maxPrice` query parameters; invalid ranges return `400`, and missing/invalid authentication returns `401`
- `POST /api/auth/login` with `{ email, password }` → `{ token, user: { id, name, email, role } }`
- `POST /api/auth/register` with `{ name, email, password }` → `{ id, name, email, role }`
- `POST /api/events` with `{ eventCode, name, venue, category, dateTime, ticketPrice, seatsAvailable }` and an ADMIN Bearer token → created event
- `PUT /api/events/{id}` with the same event fields and an ADMIN Bearer token → updated event
- `POST /api/events/{id}/add-seats` with `{ seats }` and an ADMIN Bearer token → updated event seat count
- `POST /api/events/{id}/book` with `{ tickets }` and a USER Bearer token → created booking
- `GET /api/bookings/me` with a USER Bearer token → the signed-in user's booking history
- `POST /api/bookings/{id}/cancel` with a USER Bearer token and no body → cancelled booking
- `DELETE /api/events/{id}` with an ADMIN Bearer token → `204 No Content`; permanently deletes the event and its associated bookings

The events search endpoint is restricted to authenticated USER and ADMIN accounts. Guests see a sign-in prompt instead of an event request. The admin overview and event list are built from `GET /api/events/search`; the backend does not need a separate admin-dashboard endpoint. Authenticated requests send the returned token as a Bearer token. The authenticated user and token are kept in `sessionStorage` until sign-out or the tab session ends. The mock registration is held in memory for the current page session only. Demo-account credentials are exposed only by the mock API and are not displayed when using a real backend.

The event search and its name, venue, category, date, and price filters are handled by the backend. Booking and cancellation update the mock inventory/dashboard in mock mode; real deployments must enforce seat counts and authorization on the backend.

The user dashboard loads booking history from `/api/bookings/me`. Configure `VITE_API_URL` for your backend to switch supported routes from mock responses to real records. Static category icon/tint mappings and marketing copy remain frontend presentation configuration, not business records.

## Data flow

Pages and dashboard components use hooks, hooks call services for loading/error state, services map backend DTOs for the UI, and API modules handle HTTP requests or mock responses. Components receive records through props or hooks; they do not contain account, booking, event performance, or authentication datasets.

## Where to change a feature

- Event cards, ticket quantity, and date/price controls: [`src/components/landing/EventsSection.jsx`](./src/components/landing/EventsSection.jsx)
- Event loading, filters, and status rules: [`src/hooks/useEvents.js`](./src/hooks/useEvents.js) and [`src/services/eventService.js`](./src/services/eventService.js)
- Booking and cancellation: [`src/components/user/UserBookings.jsx`](./src/components/user/UserBookings.jsx) and [`src/api/bookingsApi.js`](./src/api/bookingsApi.js)
- Admin actions: [`src/components/admin/AdminDashboard.jsx`](./src/components/admin/AdminDashboard.jsx); form and table UI: [`AdminEventForm.jsx`](./src/components/admin/AdminEventForm.jsx) and [`AdminEventTable.jsx`](./src/components/admin/AdminEventTable.jsx)
- Mock records used when no backend URL is configured: [`src/api/mockData.js`](./src/api/mockData.js)

To add another API-backed feature, start with the UI component, add a named service function for its behavior, then add the HTTP/mock request in the relevant API module.
