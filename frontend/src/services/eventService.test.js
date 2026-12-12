import { afterEach, describe, expect, test, vi } from "vitest";
import { buildEventSearchPath, eventsApi } from "../api/eventsApi.js";
import { countByCategory, filterEvents, getCategories, getEvents, toEvent } from "./eventService.js";

afterEach(() => {
  vi.restoreAllMocks();
});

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

  test("passes the authenticated token to the events API", async () => {
    const fetchEvents = vi.spyOn(eventsApi, "fetchEvents").mockResolvedValue([]);

    await getEvents({ token: "admin-jwt" });

    expect(fetchEvents).toHaveBeenCalledWith({ token: "admin-jwt" });
  });

  test("passes search filters to the authenticated events API", async () => {
    const fetchEvents = vi.spyOn(eventsApi, "fetchEvents").mockResolvedValue([]);
    const filters = { name: "music", venue: "Hyderabad", category: "concert", minPrice: "100", maxPrice: "500" };

    await getEvents({ token: "user-jwt", filters });

    expect(fetchEvents).toHaveBeenCalledWith({ token: "user-jwt", filters });
  });

  test("combines name and venue results for the landing page text search", async () => {
    const fetchEvents = vi.spyOn(eventsApi, "fetchEvents")
      .mockResolvedValueOnce([dto({ id: 1, name: "Music Night" })])
      .mockResolvedValueOnce([dto({ id: 2, venue: "Music Hall" })]);

    const events = await getEvents({ token: "user-jwt", filters: { text: "music", category: "concert" } });

    expect(fetchEvents).toHaveBeenNthCalledWith(1, {
      token: "user-jwt",
      filters: { category: "concert", name: "music" },
    });
    expect(fetchEvents).toHaveBeenNthCalledWith(2, {
      token: "user-jwt",
      filters: { category: "concert", venue: "music" },
    });
    expect(events.map((event) => event.id)).toEqual([1, 2]);
  });
});

describe("buildEventSearchPath", () => {
  test("serializes supported search parameters and omits empty fields", () => {
    expect(buildEventSearchPath({
      name: "music",
      venue: "Hyderabad",
      category: "Concert",
      minPrice: "100",
      maxPrice: "500",
    })).toBe("/api/events/search?name=music&venue=Hyderabad&category=Concert&minPrice=100&maxPrice=500");
    expect(buildEventSearchPath()).toBe("/api/events/search");
  });

  test("encodes date filters as start and end instants", () => {
    const path = buildEventSearchPath({ fromDate: "2027-01-20", toDate: "2027-01-21" });
    expect(path).toContain("startDate=");
    expect(path).toContain("endDate=");
  });

  test("preserves zero and negative prices for backend validation", () => {
    expect(buildEventSearchPath({ minPrice: 0 })).toBe("/api/events/search?minPrice=0");
    expect(buildEventSearchPath({ minPrice: -100 })).toBe("/api/events/search?minPrice=-100");
  });
});

describe("getCategories", () => {
  test("derives unique filter categories from the loaded events", () => {
    const categories = getCategories([
      { category: "concert" },
      { category: "concert" },
      { category: "community" },
    ]);

    expect(categories.filter((category) => category.id === "concert")).toHaveLength(1);
    expect(categories.find((category) => category.id === "concert").label).toBe("Concerts");
    expect(categories.find((category) => category.id === "community").label).toBe("Community");
  });
});

describe("event mutations", () => {
  test("rejects duplicate event codes in mock mode", async () => {
    await expect(eventsApi.createEvent({
      token: "admin-jwt",
      event: {
        eventCode: "EV001",
        name: "Duplicate event",
        venue: "Hall B",
        category: "concert",
        dateTime: "2027-01-20T12:30:00Z",
        ticketPrice: 799,
        seatsAvailable: 100,
      },
    })).rejects.toThrow("Event code already exists");
  });

  describe("mock event search", () => {
    test("returns an empty result for an unmatched name", async () => {
      await expect(eventsApi.fetchEvents({ filters: { name: "xyzabc" } })).resolves.toEqual([]);
    });

    test("rejects invalid price ranges and negative prices", async () => {
      await expect(eventsApi.fetchEvents({
        filters: { minPrice: "500", maxPrice: "100" },
      })).rejects.toThrow("Minimum price cannot exceed maximum price");
      await expect(eventsApi.fetchEvents({
        filters: { minPrice: "-100" },
      })).rejects.toThrow("Minimum price cannot be negative");
    });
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
