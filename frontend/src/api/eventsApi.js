import { API_URL, http } from "./httpClient.js";
import {
  EVENT_DTOS,
  MOCK_ADMIN_EVENT_STATS,
  MOCK_ADMIN_METRICS,
  MOCK_USER_DASHBOARDS,
} from "./mockData.js";

const fakeLatency = (value, ms = 200) => new Promise((resolve) => setTimeout(() => resolve(value), ms));
const findEvent = (id) => EVENT_DTOS.find((event) => String(event.id) === String(id));

function dateBoundary(date, endOfDay = false) {
  if (!date) return "";
  const boundary = endOfDay ? "23:59:59.999" : "00:00:00";
  return new Date(`${date}T${boundary}`).toISOString();
}

export function buildEventSearchPath(filters = {}) {
  const params = new URLSearchParams();
  const values = {
    name: filters.name,
    venue: filters.venue,
    category: filters.category,
    startDate: filters.startDate || dateBoundary(filters.fromDate),
    endDate: filters.endDate || dateBoundary(filters.toDate, true),
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
  };

  for (const [key, value] of Object.entries(values)) {
    if (value !== undefined && value !== null && String(value).trim() !== "") {
      params.set(key, String(value).trim());
    }
  }

  const query = params.toString();
  return `/api/events/search${query ? `?${query}` : ""}`;
}

function searchMockEvents(filters = {}) {
  const minPrice = filters.minPrice === "" || filters.minPrice == null
    ? null
    : Number(filters.minPrice);
  const maxPrice = filters.maxPrice === "" || filters.maxPrice == null
    ? null
    : Number(filters.maxPrice);

  if (minPrice !== null && !Number.isFinite(minPrice)) throw new Error("Minimum price must be a number");
  if (maxPrice !== null && !Number.isFinite(maxPrice)) throw new Error("Maximum price must be a number");
  if (minPrice !== null && minPrice < 0) throw new Error("Minimum price cannot be negative");
  if (maxPrice !== null && maxPrice < 0) throw new Error("Maximum price cannot be negative");
  if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) {
    throw new Error("Minimum price cannot exceed maximum price");
  }

  const name = filters.name?.trim().toLowerCase();
  const venue = filters.venue?.trim().toLowerCase();
  const category = filters.category?.trim().toLowerCase();
  const startDate = filters.fromDate ? dateBoundary(filters.fromDate) : filters.startDate;
  const endDate = filters.toDate ? dateBoundary(filters.toDate, true) : filters.endDate;
  if (startDate && endDate && new Date(startDate) > new Date(endDate)) {
    throw new Error("Start date cannot be after end date");
  }

  return EVENT_DTOS
    .filter((event) => {
      const eventDate = new Date(event.dateTime);
      if (eventDate.getTime() <= Date.now()) return false;
      if (name && !event.name.toLowerCase().includes(name)) return false;
      if (venue && !event.venue.toLowerCase().includes(venue)) return false;
      if (category && event.category.toLowerCase() !== category) return false;
      if (startDate && eventDate < new Date(startDate)) return false;
      if (endDate && eventDate > new Date(endDate)) return false;
      if (minPrice !== null && event.ticketPrice < minPrice) return false;
      if (maxPrice !== null && event.ticketPrice > maxPrice) return false;
      return true;
    })
    .map((event) => ({ ...event }));
}

const validateEvent = (event) => {
  if (!event.eventCode?.trim() || !event.name?.trim() || !event.venue?.trim()
    || !event.category?.trim() || !Number.isFinite(Date.parse(event.dateTime))) {
    throw new Error("Provide an event code, name, venue, category, and valid date.");
  }
  if (!Number.isFinite(event.ticketPrice) || event.ticketPrice < 0
    || !Number.isInteger(event.seatsAvailable) || event.seatsAvailable < 0) {
    throw new Error("Ticket price and available seats must be valid non-negative numbers.");
  }
};

/** Raw data access only: no filtering, sorting or formatting here. Returns backend DTOs. */
export const eventsApi = {
  /** GET /api/events/search */
  fetchEvents: ({ token, filters } = {}) => (API_URL
    ? http(buildEventSearchPath(filters), { token })
    : fakeLatency(null).then(() => searchMockEvents(filters))),

  createEvent: ({ token, event }) => {
    if (API_URL) return http("/api/events", { token, method: "POST", body: JSON.stringify(event) });
    validateEvent(event);
    if (EVENT_DTOS.some((current) => current.eventCode.toLowerCase() === event.eventCode.trim().toLowerCase())) {
      return fakeLatency(null).then(() => { throw new Error("Event code already exists"); });
    }
    const id = Math.max(0, ...EVENT_DTOS.map((item) => Number(item.id))) + 1;
    const created = {
      ...event,
      id,
      eventCode: event.eventCode.trim(),
    };
    EVENT_DTOS.push(created);
    MOCK_ADMIN_EVENT_STATS.push({ eventId: id, bookings: 0, capacity: event.seatsAvailable, status: "Published" });
    return fakeLatency({ ...created });
  },

  updateEvent: ({ token, eventId, event }) => {
    if (API_URL) return http(`/api/events/${eventId}`, { token, method: "PUT", body: JSON.stringify(event) });
    validateEvent(event);
    const current = findEvent(eventId);
    if (!current) return fakeLatency(null).then(() => { throw new Error("Event not found."); });
    if (EVENT_DTOS.some((item) => String(item.id) !== String(eventId)
      && item.eventCode.toLowerCase() === event.eventCode.trim().toLowerCase())) {
      return fakeLatency(null).then(() => { throw new Error("Event code already exists"); });
    }
    Object.assign(current, event);
    const stats = MOCK_ADMIN_EVENT_STATS.find((item) => String(item.eventId) === String(eventId));
    if (stats) stats.capacity = stats.bookings + current.seatsAvailable;
    return fakeLatency({ ...current });
  },

  addSeats: ({ token, eventId, seats }) => {
    if (API_URL) {
      return http(`/api/events/${eventId}/add-seats`, {
        token,
        method: "POST",
        body: JSON.stringify({ seats }),
      });
    }
    if (!Number.isInteger(seats) || seats < 1) {
      throw new Error("Seat quantity must be a whole number greater than zero.");
    }
    const current = findEvent(eventId);
    if (!current) return fakeLatency(null).then(() => { throw new Error("Event not found."); });
    current.seatsAvailable += seats;
    const stats = MOCK_ADMIN_EVENT_STATS.find((item) => String(item.eventId) === String(eventId));
    if (stats) stats.capacity += seats;
    return fakeLatency({ ...current });
  },

  deleteEvent: ({ token, eventId }) => {
    if (API_URL) return http(`/api/events/${eventId}`, { token, method: "DELETE" });
    const index = EVENT_DTOS.findIndex((event) => String(event.id) === String(eventId));
    if (index < 0) return fakeLatency(null).then(() => { throw new Error("Event not found."); });
    const event = EVENT_DTOS[index];
    const stats = MOCK_ADMIN_EVENT_STATS.find((event) => String(event.eventId) === String(eventId));
    const deletedTicketCount = stats?.bookings ?? Object.values(MOCK_USER_DASHBOARDS)
      .flatMap((dashboard) => dashboard.bookingRecords)
      .filter((record) => String(record.eventId) === String(eventId) && record.status !== "cancelled")
      .reduce((total, record) => total + record.tickets, 0);

    EVENT_DTOS.splice(index, 1);
    for (const dashboard of Object.values(MOCK_USER_DASHBOARDS)) {
      dashboard.bookingRecords = dashboard.bookingRecords
        .filter((record) => String(record.eventId) !== String(eventId));
    }

    MOCK_ADMIN_METRICS.ticketBookings = Math.max(
      0,
      MOCK_ADMIN_METRICS.ticketBookings - deletedTicketCount,
    );
    MOCK_ADMIN_METRICS.grossTicketSales = Math.max(
      0,
      MOCK_ADMIN_METRICS.grossTicketSales - event.ticketPrice * deletedTicketCount,
    );

    const statsIndex = MOCK_ADMIN_EVENT_STATS.findIndex((event) => String(event.eventId) === String(eventId));
    if (statsIndex >= 0) MOCK_ADMIN_EVENT_STATS.splice(statsIndex, 1);
    return fakeLatency({ success: true });
  },

};
