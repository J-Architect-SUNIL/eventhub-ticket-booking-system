import { beforeEach, expect, test, vi } from "vitest";

const { http } = vi.hoisted(() => ({ http: vi.fn() }));
vi.mock("./httpClient.js", () => ({ API_URL: "http://localhost:8080", http }));

import { eventsApi } from "./eventsApi.js";

beforeEach(() => {
  vi.clearAllMocks();
});

test("adds seats with the authenticated add-seats endpoint and payload", async () => {
  const updatedEvent = { id: 1, seatsAvailable: 150 };
  http.mockResolvedValue(updatedEvent);

  await expect(eventsApi.addSeats({
    token: "admin-jwt",
    eventId: 1,
    seats: 50,
  })).resolves.toEqual(updatedEvent);

  expect(http).toHaveBeenCalledWith("/api/events/1/add-seats", {
    token: "admin-jwt",
    method: "POST",
    body: JSON.stringify({ seats: 50 }),
  });
});
