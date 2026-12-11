import { API_URL, http } from "./httpClient.js";
import { EVENT_DTOS } from "./mockData.js";

const fakeLatency = (value, ms = 200) => new Promise((resolve) => setTimeout(() => resolve(value), ms));

/** Raw data access only: no filtering, sorting or formatting here. Returns backend DTOs. */
export const eventsApi = {
  /** GET /api/events */
  fetchEvents: () => (API_URL ? http("/api/events") : fakeLatency(EVENT_DTOS.map((e) => ({ ...e })))),
};
