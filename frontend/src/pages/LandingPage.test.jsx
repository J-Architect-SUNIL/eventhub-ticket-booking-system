import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, test, vi } from "vitest";
import { eventsApi } from "../api/eventsApi.js";
import LandingPage from "./LandingPage.jsx";

const eventsRegion = () => within(screen.getByRole("region", { name: /^events$/i }));
const demoUser = { id: "demo-user-001", role: "user", name: "Maya Chen", token: "mock-token-demo-user-001" };
const renderLandingPage = (user = demoUser) => render(<MemoryRouter><LandingPage user={user} /></MemoryRouter>);

afterEach(() => {
  vi.restoreAllMocks();
});

test("loads upcoming events, filters by category and search, and shows unavailable states", async () => {
  const u = userEvent.setup();
  renderLandingPage();
  expect(await eventsRegion().findByText("Indie Music Festival")).toBeTruthy();
  expect(eventsRegion().getByRole("button", { name: "Sold out" }).disabled).toBe(true);
  expect(eventsRegion().queryByText("Last Night at the Opera")).toBeNull();

  await u.click(screen.getByRole("button", { name: "Conferences" }));
  expect(await eventsRegion().findByText("Future Tech Summit")).toBeTruthy();
  await waitFor(() => expect(eventsRegion().queryByText("Indie Music Festival")).toBeNull());

  await u.click(screen.getByRole("button", { name: "All" }));
  await u.type(screen.getByLabelText("Search events"), "kolkata");
  await u.click(screen.getByRole("button", { name: "Search" }));
  expect(await eventsRegion().findByText("An Evening of Stories")).toBeTruthy();
  await waitFor(() => expect(eventsRegion().queryByText("Champions Arena")).toBeNull());
});

test("selects ticket quantity before creating a booking", async () => {
  const u = userEvent.setup();
  const fetchEvents = vi.spyOn(eventsApi, "fetchEvents");
  renderLandingPage();
  await eventsRegion().findByText("Indie Music Festival");
  expect(fetchEvents).toHaveBeenCalledTimes(1);
  await u.clear(screen.getByLabelText("Ticket quantity for Indie Music Festival"));
  await u.type(screen.getByLabelText("Ticket quantity for Indie Music Festival"), "2");
  await u.click(eventsRegion().getAllByRole("button", { name: "Book" })[0]);
  expect(await screen.findByText(/2 tickets booked/i)).toBeTruthy();
  expect(eventsRegion().getByText("118 seats left")).toBeTruthy();
  expect(fetchEvents).toHaveBeenCalledTimes(1);
});

test("filters events by date and price ranges", async () => {
  const u = userEvent.setup();
  renderLandingPage();
  await eventsRegion().findByText("Future Tech Summit");
  const targetDate = new Date();
  targetDate.setDate(targetDate.getDate() + 9);
  const dateValue = `${targetDate.getFullYear()}-${String(targetDate.getMonth() + 1).padStart(2, "0")}-${String(targetDate.getDate()).padStart(2, "0")}`;
  await u.type(screen.getByLabelText("From date"), dateValue);
  await u.type(screen.getByLabelText("To date"), dateValue);
  await u.type(screen.getByLabelText("Minimum price"), "1000");
  expect(await eventsRegion().findByText("Future Tech Summit")).toBeTruthy();
  await waitFor(() => expect(eventsRegion().queryByText("Indie Music Festival")).toBeNull());
});

test("public landing avoids the protected events endpoint and signed-in landing requests upcoming events", async () => {
  const fetchEvents = vi.spyOn(eventsApi, "fetchEvents");
  const publicPage = renderLandingPage(null);
  expect(await screen.findByText("Sign in to browse upcoming events and book tickets.")).toBeTruthy();
  expect(fetchEvents).not.toHaveBeenCalled();

  publicPage.unmount();
  renderLandingPage(demoUser);
  await eventsRegion().findByText("Indie Music Festival");
  expect(fetchEvents).toHaveBeenLastCalledWith({
    token: demoUser.token,
    filters: expect.objectContaining({ name: "", venue: "", category: "" }),
  });
  fetchEvents.mockRestore();
});

test("shows dashboard actions instead of login and signup for a signed-in user", async () => {
  renderLandingPage();

  expect(screen.getAllByRole("link", { name: "Dashboard" }).length).toBeGreaterThan(0);
  expect(screen.getByRole("link", { name: "Go to dashboard" })).toBeTruthy();
  expect(screen.queryByRole("link", { name: "Log in" })).toBeNull();
  expect(screen.queryByRole("link", { name: "Get started" })).toBeNull();
  expect(screen.queryByRole("link", { name: "Create free account" })).toBeNull();
});
