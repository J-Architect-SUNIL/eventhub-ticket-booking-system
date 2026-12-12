import { describe, expect, test, vi } from "vitest";
import { categoriesApi } from "../api/categoriesApi.js";
import { eventsApi } from "../api/eventsApi.js";
import { countByCategory, filterEvents, getCategories, getEvents, toEvent } from "./eventService.js";

const NOW = new Date("2026-01-01T10:00:00Z").getTime();
const dto = (o) => ({ id: 1, eventCode: "X1", name: "Rock Night", venue: "Hall A", category: "concert", dateTime: "2026-01-05T18:00:00Z", ticketPrice: 500, seatsAvailable: 10, ...o });

describe("toEvent", () => {
  test("maps DTO fields and derives status", () => {
    expect(toEvent(dto(), NOW)).toMatchObject({ code: "X1", price: 500, seatsAvailable: 10, status: "available" });
    expect(toEvent(dto({ seatsAvailable: 0 }), NOW).status).toBe("sold_out");
    expect(toEvent(dto({ dateTime: "2025-12-31T10:00:00Z" }), NOW).status).toBe("started");
  });
});

describe("getEvents", () => {
  test("returns past events after upcoming events, with both groups sorted", async () => {
    vi.spyOn(eventsApi, "fetchEvents").mockResolvedValue([
      dto({ id: 1, dateTime: "2026-01-09T18:00:00Z" }), dto({ id: 2, dateTime: "2025-12-30T18:00:00Z" }), dto({ id: 3, dateTime: "2026-01-02T18:00:00Z" }),
    ]);
    expect((await getEvents({ now: NOW })).map((e) => e.id)).toEqual([3, 1, 2]);
  });

  test("requests and returns only the requested number of events", async () => {
    const events = Array.from({ length: 15 }, (_, id) => dto({
      id,
      dateTime: `2026-01-${String((id % 28) + 2).padStart(2, "0")}T18:00:00Z`,
    }));
    const fetchEvents = vi.spyOn(eventsApi, "fetchEvents").mockResolvedValue(events);

    expect(await getEvents({ limit: 10, now: NOW })).toHaveLength(10);
    expect(fetchEvents).toHaveBeenCalledWith({ limit: 10 });
  });
});

describe("getCategories", () => {
  test("maps category records from the API for the UI", async () => {
    vi.spyOn(categoriesApi, "fetchCategories").mockResolvedValue([{ id: "community", name: "Community" }]);
    expect(await getCategories()).toMatchObject([{ id: "community", label: "Community" }]);
  });
});

describe("filterEvents / countByCategory", () => {
  const list = [toEvent(dto(), NOW), toEvent(dto({ id: 2, name: "Tech Talk", venue: "Hub", category: "conference" }), NOW)];
  test("filters by category and text (name or venue)", () => {
    expect(filterEvents(list, { category: "concert" })).toHaveLength(1);
    expect(filterEvents(list, { text: "hub" })[0].name).toBe("Tech Talk");
    expect(filterEvents(list, { category: "sports" })).toHaveLength(0);
  });
  test("filters by inclusive date and price bounds", () => {
    const datedList = [
      toEvent(dto({ dateTime: "2026-01-05T18:00:00Z", ticketPrice: 300 }), NOW),
      toEvent(dto({ id: 2, dateTime: "2026-01-09T18:00:00Z", ticketPrice: 700 }), NOW),
    ];
    expect(filterEvents(datedList, { fromDate: "2026-01-06", maxPrice: "700" })).toHaveLength(1);
    expect(filterEvents(datedList, { minPrice: "400", maxPrice: "600" })).toHaveLength(0);
  });
  test("counts per category", () => expect(countByCategory(list)).toEqual({ concert: 1, conference: 1 }));
});
