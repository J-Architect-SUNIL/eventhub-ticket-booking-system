import { eventsApi } from "../api/eventsApi.js";
import { bookingsApi } from "../api/bookingsApi.js";
import { categoryPresentation } from "../constants/categories.js";

/** Map a backend DTO to the model the UI works with (renamed fields, real Date, derived status). */
export function toEvent(dto, now = Date.now()) {
  const startsAt = new Date(dto.dateTime);
  const soldOut = dto.seatsAvailable === 0;
  return {
    id: dto.id,
    code: dto.eventCode,
    name: dto.name,
    venue: dto.venue,
    category: dto.category,
    startsAt,
    price: dto.ticketPrice,
    seatsAvailable: dto.seatsAvailable,
    status: startsAt.getTime() <= now ? "started" : soldOut ? "sold_out" : "available",
  };
}

/** Returns the matching upcoming events from the backend search endpoint. */
export async function getEvents({ token, now = Date.now(), filters } = {}) {
  let dtos;
  const searchText = filters?.text?.trim();
  if (searchText && !filters.name && !filters.venue) {
    const searchFilters = { ...filters };
    delete searchFilters.text;
    const [nameMatches, venueMatches] = await Promise.all([
      eventsApi.fetchEvents({
        ...(token ? { token } : {}),
        filters: { ...searchFilters, name: searchText },
      }),
      eventsApi.fetchEvents({
        ...(token ? { token } : {}),
        filters: { ...searchFilters, venue: searchText },
      }),
    ]);
    dtos = [...new Map([...nameMatches, ...venueMatches].map((event) => [event.id, event])).values()];
  } else {
    dtos = await eventsApi.fetchEvents({
      ...(token ? { token } : {}),
      ...(filters ? { filters } : {}),
    });
  }
  const events = dtos.map((dto) => toEvent(dto, now)).sort((a, b) => {
    const aPast = a.status === "started";
    const bPast = b.status === "started";
    if (aPast && !bPast) return 1;
    if (!aPast && bPast) return -1;
    if (aPast) return b.startsAt - a.startsAt;
    return a.startsAt - b.startsAt;
  });
  return events;
}

const CATEGORY_LABELS = {
  concert: "Concerts",
  conference: "Conferences",
  sports: "Sports",
  theatre: "Theatre",
};

export function getCategories(events) {
  const ids = new Set([
    ...Object.keys(CATEGORY_LABELS),
    ...events.map((event) => event.category).filter(Boolean),
  ]);
  return [...ids].map((id) => ({
    id,
    label: CATEGORY_LABELS[id] || `${id.charAt(0).toUpperCase()}${id.slice(1)}`,
    ...categoryPresentation(id),
  }));
}

/** Pure filter by category id and free text (name or venue). */
const dateKey = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

export function filterEvents(events, {
  category = "",
  text = "",
  name = "",
  venue = "",
  fromDate = "",
  toDate = "",
  minPrice = "",
  maxPrice = "",
} = {}) {
  const t = text.trim().toLowerCase();
  const eventName = name.trim().toLowerCase();
  const eventVenue = venue.trim().toLowerCase();
  const minimum = minPrice === "" ? null : Number(minPrice);
  const maximum = maxPrice === "" ? null : Number(maxPrice);
  return events.filter((event) => {
    if (category && event.category !== category) return false;
    if (t && !`${event.name} ${event.venue}`.toLowerCase().includes(t)) return false;
    if (eventName && !event.name.toLowerCase().includes(eventName)) return false;
    if (eventVenue && !event.venue.toLowerCase().includes(eventVenue)) return false;

    const eventDate = dateKey(event.startsAt);
    if (fromDate && eventDate < fromDate) return false;
    if (toDate && eventDate > toDate) return false;
    if (minimum !== null && event.price < minimum) return false;
    if (maximum !== null && event.price > maximum) return false;
    return true;
  });
}

export function countByCategory(events) {
  const counts = {};
  for (const event of events) {
    if (event.status === "started") continue;
    counts[event.category] = (counts[event.category] || 0) + 1;
  }
  return counts;
}

export const bookEvent = (request) => bookingsApi.createBooking(request);
export const createEvent = (request) => eventsApi.createEvent(request);
export const updateEvent = (request) => eventsApi.updateEvent(request);
export const deleteEvent = (request) => eventsApi.deleteEvent(request);

export function addEventSeats({ token, eventId, quantity }) {
 return eventsApi.addSeats({ token, eventId, seats: quantity });
}
