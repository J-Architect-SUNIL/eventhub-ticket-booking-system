import { beforeEach, expect, test, vi } from "vitest";

const { http } = vi.hoisted(() => ({ http: vi.fn() }));
vi.mock("./httpClient.js", () => ({ API_URL: "http://localhost:8080", http }));

import { dashboardApi } from "./dashboardApi.js";

beforeEach(() => {
  vi.clearAllMocks();
});

test("loads the current user's bookings without requesting an unsupported dashboard route", async () => {
  const bookings = [{ id: 1, tickets: 2, status: "CONFIRMED" }];
  http.mockResolvedValue(bookings);

  await expect(dashboardApi.fetchUserDashboard({ token: "user-jwt", userId: 2 })).resolves.toEqual({
    bookings,
  });

  expect(http).toHaveBeenCalledOnce();
  expect(http).toHaveBeenCalledWith("/api/bookings/me", { token: "user-jwt" });
});

test("cancels a booking with the owner's token and no request body", async () => {
  const cancelledBooking = { id: 1, status: "CANCELLED" };
  http.mockResolvedValue(cancelledBooking);

  await expect(dashboardApi.cancelBooking({
    token: "user-jwt",
    bookingId: 1,
    userId: 2,
  })).resolves.toEqual(cancelledBooking);

  expect(http).toHaveBeenCalledWith("/api/bookings/1/cancel", {
    token: "user-jwt",
    method: "POST",
  });
});
