import { afterEach, expect, test, vi } from "vitest";
import { dashboardApi } from "../api/dashboardApi.js";
import { getUserDashboard } from "./dashboardService.js";

afterEach(() => {
  vi.restoreAllMocks();
});

test("maps booking response event fields for the dashboard", async () => {
  vi.spyOn(dashboardApi, "fetchUserDashboard").mockResolvedValue({
    bookings: [{
      id: 1,
      tickets: 2,
      status: "CONFIRMED",
      event: {
        id: 1,
        name: "Music Festival",
        dateTime: "2026-12-25T10:00:00Z",
        ticketPrice: 500,
      },
    }],
  });

  const dashboard = await getUserDashboard({ token: "user-jwt", userId: 2 });

  expect(dashboard.bookings[0]).toMatchObject({
    id: 1,
    status: "confirmed",
    event: {
      name: "Music Festival",
      startsAt: new Date("2026-12-25T10:00:00Z"),
      price: 500,
    },
  });
});
