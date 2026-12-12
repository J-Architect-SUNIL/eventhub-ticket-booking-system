import { API_URL, http } from "./httpClient.js";
import { EVENT_DTOS, MOCK_ADMIN_EVENT_STATS, MOCK_USER_DASHBOARDS } from "./mockData.js";

const fakeLatency = (value, ms = 200) => new Promise((resolve) => setTimeout(() => resolve(value), ms));
const findEvent = (id) => EVENT_DTOS.find((event) => String(event.id) === String(id));

const validateEvent = (event) => {
  if (!event.name?.trim() || !event.venue?.trim() || !event.category?.trim() || !Number.isFinite(Date.parse(event.dateTime))) {
    throw new Error("Provide an event name, venue, category, and valid date.");
  }
  if (!Number.isFinite(event.ticketPrice) || event.ticketPrice < 0
    || !Number.isInteger(event.seatsAvailable) || event.seatsAvailable < 0) {
    throw new Error("Ticket price and available seats must be valid non-negative numbers.");
  }
};

/** Raw data access only: no filtering, sorting or formatting here. Returns backend DTOs. */
export const eventsApi = {
  /** GET /api/events */
  fetchEvents: ({ limit } = {}) => {
    if (API_URL) {
      const query = limit == null ? "" : `?limit=${encodeURIComponent(limit)}`;
      return http(`/api/events${query}`);
    }
    const events = EVENT_DTOS.map((event) => ({ ...event }));
    return fakeLatency(limit == null ? events : events.slice(0, limit));
  },

  createEvent: ({ token, event }) => {
    if (API_URL) return http("/api/admin/events", { token, method: "POST", body: JSON.stringify(event) });
    validateEvent(event);
    const id = Math.max(0, ...EVENT_DTOS.map((item) => Number(item.id))) + 1;
    const created = {
      ...event,
      id,
      eventCode: `EV${String(id).padStart(3, "0")}`,
    };
    EVENT_DTOS.push(created);
    MOCK_ADMIN_EVENT_STATS.push({ eventId: id, bookings: 0, capacity: event.seatsAvailable, status: "Published" });
    return fakeLatency({ ...created });
  },

  updateEvent: ({ token, eventId, event }) => {
    if (API_URL) return http(`/api/admin/events/${eventId}`, { token, method: "PUT", body: JSON.stringify(event) });
    validateEvent(event);
    const current = findEvent(eventId);
    if (!current) return fakeLatency(null).then(() => { throw new Error("Event not found."); });
    Object.assign(current, event);
    const stats = MOCK_ADMIN_EVENT_STATS.find((item) => String(item.eventId) === String(eventId));
    if (stats) stats.capacity = stats.bookings + current.seatsAvailable;
    return fakeLatency({ ...current });
  },

  deleteEvent: ({ token, eventId }) => {
    if (API_URL) return http(`/api/admin/events/${eventId}`, { token, method: "DELETE" });
    const index = EVENT_DTOS.findIndex((event) => String(event.id) === String(eventId));
    if (index < 0) return fakeLatency(null).then(() => { throw new Error("Event not found."); });
    const stats = MOCK_ADMIN_EVENT_STATS.find((event) => String(event.eventId) === String(eventId));
    const hasBookings = stats?.bookings > 0 || Object.values(MOCK_USER_DASHBOARDS)
      .some((dashboard) => dashboard.bookingRecords.some((record) => String(record.eventId) === String(eventId)));
    if (hasBookings) {
      return fakeLatency(null).then(() => { throw new Error("Events with bookings can’t be deleted."); });
    }
    EVENT_DTOS.splice(index, 1);
    const statsIndex = MOCK_ADMIN_EVENT_STATS.findIndex((event) => String(event.eventId) === String(eventId));
    if (statsIndex >= 0) MOCK_ADMIN_EVENT_STATS.splice(statsIndex, 1);
    for (const dashboard of Object.values(MOCK_USER_DASHBOARDS)) {
      dashboard.savedEventIds = dashboard.savedEventIds.filter((id) => String(id) !== String(eventId));
    }
    return fakeLatency({ success: true });
  },

  addSeats: ({ token, eventId, quantity }) => {
    if (API_URL) {
      return http(`/api/admin/events/${eventId}/seats`, {
        token,
        method: "POST",
        body: JSON.stringify({ quantity }),
      });
    }
    if (!Number.isInteger(quantity) || quantity < 1) throw new Error("Seat quantity must be a whole number greater than zero.");
    const event = findEvent(eventId);
    if (!event) return fakeLatency(null).then(() => { throw new Error("Event not found."); });
    event.seatsAvailable += quantity;
    const stats = MOCK_ADMIN_EVENT_STATS.find((item) => String(item.eventId) === String(eventId));
    if (stats) stats.capacity += quantity;
    else MOCK_ADMIN_EVENT_STATS.push({ eventId: event.id, bookings: 0, capacity: event.seatsAvailable, status: "Published" });
    return fakeLatency({ ...event });
  },
};
