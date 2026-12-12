import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { expect, test, vi } from "vitest";
import App from "../App.jsx";
import DashboardPage from "./DashboardPage.jsx";

test("renders user dashboard activity from the account data source", async () => {
  const user = userEvent.setup();
  const { container } = render(<MemoryRouter><DashboardPage user={{ id: "demo-user-001", role: "user", name: "Avery Chen", email: "avery@example.com" }} /></MemoryRouter>);

  expect(container.firstElementChild.className).toContain("overflow-hidden");
  expect(screen.getByRole("main").className).toContain("overflow-y-auto");
  expect(screen.getAllByRole("navigation", { name: "Dashboard navigation" })).toHaveLength(2);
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

  await user.type(screen.getByLabelText("Name or venue"), "Indie");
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
  await user.type(screen.getByLabelText("Name"), "Test Showcase");
  await user.type(screen.getByLabelText("Venue"), "Main Hall");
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
  const nameInput = screen.getByLabelText("Name");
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

