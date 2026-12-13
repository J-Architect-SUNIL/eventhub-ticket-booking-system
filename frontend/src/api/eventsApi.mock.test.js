import { afterEach, beforeEach, expect, test, vi } from "vitest";

vi.mock("./httpClient.js", () => ({ API_URL: "", http: vi.fn() }));

import { eventsApi } from "./eventsApi.js";
import {
  EVENT_DTOS,
  MOCK_ADMIN_EVENT_STATS,
  MOCK_ADMIN_METRICS,
  MOCK_USER_DASHBOARDS,
} from "./mockData.js";

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

test("deletes an event and its associated bookings in mock mode", async () => {
  const event = EVENT_DTOS.find((item) => item.id === 3);
  const eventStats = MOCK_ADMIN_EVENT_STATS.find((item) => item.eventId === event.id);
  const dashboard = MOCK_USER_DASHBOARDS["demo-user-001"];
  const ticketBookingsBefore = MOCK_ADMIN_METRICS.ticketBookings;
  const grossSalesBefore = MOCK_ADMIN_METRICS.grossTicketSales;

  const deletion = eventsApi.deleteEvent({ eventId: event.id });
  await vi.runAllTimersAsync();
  await deletion;

  expect(EVENT_DTOS).not.toContain(event);
  expect(dashboard.bookingRecords.some((record) => record.eventId === event.id)).toBe(false);
  expect(MOCK_ADMIN_EVENT_STATS).not.toContain(eventStats);
  expect(MOCK_ADMIN_METRICS.ticketBookings).toBe(ticketBookingsBefore - eventStats.bookings);
  expect(MOCK_ADMIN_METRICS.grossTicketSales).toBe(
    grossSalesBefore - event.ticketPrice * eventStats.bookings,
  );
});
