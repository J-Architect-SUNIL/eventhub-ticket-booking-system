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

/** Returns upcoming events first, followed by past events with the most recent first. */
export async function getEvents({ token, now = Date.now() } = {}) {
  const dtos = await eventsApi.fetchEvents(token ? { token } : {});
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
  return [...new Set(events.map((event) => event.category).filter(Boolean))].map((id) => ({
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
  fromDate = "",
  toDate = "",
  minPrice = "",
  maxPrice = "",
} = {}) {
  const t = text.trim().toLowerCase();
  const minimum = minPrice === "" ? null : Number(minPrice);
  const maximum = maxPrice === "" ? null : Number(maxPrice);
  return events.filter((event) => {
    if (category && event.category !== category) return false;
    if (t && !`${event.name} ${event.venue}`.toLowerCase().includes(t)) return false;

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

export async function addEventSeats({ token, eventId, quantity }) {
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new Error("Seat quantity must be a whole number greater than zero.");
  }
  const events = await getEvents({ token });
  const event = events.find((item) => String(item.id) === String(eventId));
  if (!event) throw new Error("Event not found.");
  return updateEvent({
    token,
    eventId,
    event: {
      eventCode: event.code,
      name: event.name,
      venue: event.venue,
      category: event.category,
      dateTime: event.startsAt.toISOString(),
      ticketPrice: event.price,
      seatsAvailable: event.seatsAvailable + quantity,
    },
  });
}
