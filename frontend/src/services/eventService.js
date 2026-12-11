import { eventsApi } from "../api/eventsApi.js";

/** Map a backend DTO to the model the UI works with (renamed fields, real Date, derived status). */
export function toEvent(dto, now = Date.now()) {
  const startsAt = new Date(dto.dateTime);
  const soldOut = dto.seatsAvailable === 0;
  return {
    id: dto.id, code: dto.eventCode, name: dto.name, venue: dto.venue, category: dto.category,
    startsAt, price: dto.ticketPrice, seatsAvailable: dto.seatsAvailable,
    status: startsAt.getTime() <= now ? "started" : soldOut ? "sold_out" : "available",
  };
}

/** Upcoming events (not yet started), soonest first. */
export async function getUpcomingEvents(now = Date.now()) {
  const dtos = await eventsApi.fetchEvents();
  return dtos.map((d) => toEvent(d, now)).filter((e) => e.status !== "started").sort((a, b) => a.startsAt - b.startsAt);
}

/** Pure filter by category id and free text (name or venue). */
export function filterEvents(events, { category = "", text = "" } = {}) {
  const t = text.trim().toLowerCase();
  return events.filter((e) => (!category || e.category === category) && (!t || `${e.name} ${e.venue}`.toLowerCase().includes(t)));
}

export const countByCategory = (events) =>
  events.reduce((acc, e) => ({ ...acc, [e.category]: (acc[e.category] || 0) + 1 }), {});
