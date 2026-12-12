import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, test, vi } from "vitest";
import App from "../App.jsx";
import { eventsApi } from "../api/eventsApi.js";
import DashboardPage from "./DashboardPage.jsx";

afterEach(() => {
  vi.restoreAllMocks();
});

test("renders user dashboard activity from the account data source", async () => {
  const user = userEvent.setup();
  const { container } = render(<MemoryRouter><DashboardPage user={{ id: "demo-user-001", role: "user", name: "Avery Chen", email: "avery@example.com" }} /></MemoryRouter>);

  expect(container.firstElementChild.className).toContain("overflow-hidden");
  expect(screen.getByRole("main").className).toContain("overflow-y-auto");
  expect(screen.getAllByRole("navigation", { name: "Dashboard navigation" })).toHaveLength(2);
  expect(screen.queryByRole("button", { name: "Saved events" })).toBeNull();
  expect(screen.getByRole("heading", { name: "Welcome back, Avery Chen" })).toBeTruthy();
  expect(await screen.findByText("Indie Music Festival")).toBeTruthy();
  expect(screen.queryByRole("heading", { name: "My bookings" })).toBeNull();
  expect(screen.queryByRole("heading", { name: "My profile" })).toBeNull();
  await user.click(screen.getAllByRole("button", { name: "My bookings" })[0]);
  expect(screen.getByRole("heading", { name: "My bookings" })).toBeTruthy();
  expect(screen.queryByRole("heading", { name: "My profile" })).toBeNull();
  await user.click(screen.getAllByRole("button", { name: "My profile" })[0]);
  expect(screen.getByText("avery@example.com")).toBeTruthy();
  expect(screen.queryByRole("heading", { name: "My bookings" })).toBeNull();
  await user.click(screen.getAllByRole("button", { name: "Explore events" })[0]);
  expect(await screen.findByText("Indie Music Festival")).toBeTruthy();
  expect(screen.getByRole("region", { name: "Events" }).className).toContain("py-0");
  expect(screen.queryByRole("heading", { name: "Welcome back, Avery Chen" })).toBeNull();
});

test("cancelling a booking marks it cancelled in the booking list", async () => {
  const user = userEvent.setup();
  render(<MemoryRouter><DashboardPage user={{
    id: "demo-user-001",
    role: "user",
    name: "Maya Chen",
    token: "mock-token-demo-user-001",
  }} /></MemoryRouter>);

  await user.click(screen.getAllByRole("button", { name: "My bookings" })[0]);
  expect(await screen.findByRole("columnheader", { name: "Booked on" })).toBeTruthy();
  const indieBooking = await screen.findByRole("row", { name: /Indie Music Festival/ });
  expect(within(indieBooking).getByText("₹1,598")).toBeTruthy();
  const cancelButtons = await screen.findAllByRole("button", { name: "Cancel" });
  await user.click(cancelButtons[0]);
  expect(await screen.findByText("Cancelled")).toBeTruthy();
});

test("booking updates available seats without reloading dashboard events", async () => {
  const user = userEvent.setup();
  const fetchEvents = vi.spyOn(eventsApi, "fetchEvents");
  render(<MemoryRouter><DashboardPage user={{
    id: "demo-user-001",
    role: "user",
    name: "Maya Chen",
    token: "mock-token-demo-user-001",
  }} /></MemoryRouter>);

  const quantityInput = await screen.findByLabelText("Ticket quantity for Indie Music Festival");
  const initialSeatLabel = (await screen.findAllByText(/^\d+ Seats Left$/))[0].textContent;
  const initialSeats = Number(initialSeatLabel.split(" ")[0]);
  expect(fetchEvents).toHaveBeenCalledTimes(1);
  await user.clear(quantityInput);
  await user.type(quantityInput, "2");
  await user.click(within(quantityInput.closest("article")).getByRole("button", { name: "Book" }));

  expect(await screen.findByText(/2 tickets booked/i)).toBeTruthy();
  expect(await screen.findByText(`${initialSeats - 2} Seats Left`)).toBeTruthy();
  expect(fetchEvents).toHaveBeenCalledTimes(1);
}, 15000);

test("renders and filters the admin event list in the overview", async () => {
  const user = userEvent.setup();
  const { container } = render(<MemoryRouter><DashboardPage user={{ id: "demo-admin-001", role: "admin", name: "Alex Admin" }} /></MemoryRouter>);

  expect(container.firstElementChild.className).toContain("overflow-hidden");
  expect(screen.getByRole("main").className).toContain("overflow-y-auto");
  expect(screen.getAllByRole("navigation", { name: "Dashboard navigation" })).toHaveLength(2);
  expect(screen.getByRole("heading", { name: "Welcome, Alex Admin" })).toBeTruthy();
  expect(await screen.findByRole("heading", { name: "Upcoming events" })).toBeTruthy();
  expect(screen.getByRole("table")).toBeTruthy();
  expect(await screen.findByText("Indie Music Festival")).toBeTruthy();

  await user.type(screen.getByLabelText("Name"), "Indie");
  expect(await screen.findByText("1 event shown")).toBeTruthy();
  expect(screen.getByText("Indie Music Festival")).toBeTruthy();
  expect(screen.queryByText("Future Tech Summit")).toBeNull();
});

test("admin can create, edit, add seats to, and delete an event", async () => {
  const user = userEvent.setup();
  render(<MemoryRouter><DashboardPage user={{
    id: "demo-admin-001",
    role: "admin",
    name: "Alex Admin",
    token: "mock-token-demo-admin-001",
  }} /></MemoryRouter>);
  await user.click(screen.getAllByRole("button", { name: "Add an event" })[0]);

  expect(screen.getByRole("dialog")).toBeTruthy();
  await user.type(within(screen.getByRole("dialog")).getByLabelText("Name"), "Test Showcase");
  await user.type(within(screen.getByRole("dialog")).getByLabelText("Venue"), "Main Hall");
  await user.selectOptions(within(screen.getByRole("dialog")).getByLabelText("Category"), "concert");
  fireEvent.change(screen.getByLabelText("Date and time"), { target: { value: "2027-06-20T19:00" } });
  await user.type(screen.getByLabelText("Ticket price (₹)"), "50");
  await user.type(screen.getByLabelText("Seats available"), "10");
  await user.type(screen.getByLabelText("Event code"), "EV999");
  await user.click(screen.getByRole("button", { name: "Add event" }));

  let eventRow = await screen.findByRole("row", { name: /Test Showcase/ });
  expect(within(eventRow).getByText("EV999")).toBeTruthy();
  await user.click(within(eventRow).getByRole("button", { name: "Add seats" }));
  await user.type(screen.getByLabelText("Seats to add to Test Showcase"), "4");
  await user.click(within(eventRow).getByRole("button", { name: "Add", exact: true }));
  await waitFor(() => expect(eventRow.textContent).toContain("14"));

  await user.click(within(eventRow).getByRole("button", { name: "Edit" }));
  const nameInput = within(screen.getByRole("dialog")).getByLabelText("Name");
  await user.clear(nameInput);
  await user.type(nameInput, "Updated Showcase");
  await user.click(screen.getByRole("button", { name: "Save changes" }));
  eventRow = await screen.findByRole("row", { name: /Updated Showcase/ });

  const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(true);
  await user.click(within(eventRow).getByRole("button", { name: "Delete" }));
  await waitFor(() => expect(screen.queryByText("Updated Showcase")).toBeNull());
  confirmSpy.mockRestore();
}, 15000);

test("does not display a role dashboard until an account role is available", () => {
  render(<MemoryRouter initialEntries={["/dashboard"]}><App /></MemoryRouter>);

  expect(screen.getByRole("heading", { name: "Dashboard access is not available" })).toBeTruthy();
});

