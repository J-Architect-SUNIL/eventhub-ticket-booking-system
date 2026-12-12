import { beforeEach, expect, test, vi } from "vitest";

const { http } = vi.hoisted(() => ({ http: vi.fn() }));
vi.mock("./httpClient.js", () => ({ API_URL: "http://localhost:8080", http }));

import { bookingsApi } from "./bookingsApi.js";

beforeEach(() => {
  vi.clearAllMocks();
});

test("fetches the signed-in user's bookings with the Bearer token", async () => {
  const bookings = [{ id: 1, tickets: 2, status: "CONFIRMED" }];
  http.mockResolvedValue(bookings);

  await expect(bookingsApi.fetchMyBookings({ token: "user-jwt" })).resolves.toEqual(bookings);

  expect(http).toHaveBeenCalledWith("/api/bookings/me", { token: "user-jwt" });
});

test("books event tickets using the authenticated event booking endpoint", async () => {
  const booking = { id: 1, tickets: 2, status: "CONFIRMED" };
  http.mockResolvedValue(booking);

  await expect(bookingsApi.createBooking({
    token: "user-jwt",
    userId: 2,
    eventId: 1,
    quantity: 2,
  })).resolves.toEqual(booking);

  expect(http).toHaveBeenCalledWith("/api/events/1/book", {
    token: "user-jwt",
    method: "POST",
    body: JSON.stringify({ tickets: 2 }),
  });
});
