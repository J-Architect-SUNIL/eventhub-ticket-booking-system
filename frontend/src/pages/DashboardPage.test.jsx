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
  await screen.findByText("4", { exact: true });
  expect(screen.getByText("Events attended").parentElement.textContent).toContain("4");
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
  const cancelButtons = await screen.findAllByRole("button", { name: "Cancel booking" });
  await user.click(cancelButtons[0]);
  expect(await screen.findByText("Cancelled")).toBeTruthy();
});

test("renders admin metrics and events from the dashboard data source", async () => {
  const user = userEvent.setup();
  const { container } = render(<MemoryRouter><DashboardPage user={{ id: "demo-admin-001", role: "admin", name: "Alex Admin" }} /></MemoryRouter>);

  expect(container.firstElementChild.className).toContain("overflow-hidden");
  expect(screen.getByRole("main").className).toContain("overflow-y-auto");
  expect(screen.getAllByRole("navigation", { name: "Dashboard navigation" })).toHaveLength(2);
  expect(screen.getByRole("heading", { name: "Welcome, Alex Admin" })).toBeTruthy();
  expect(screen.queryByRole("heading", { name: "Event performance" })).toBeNull();
  await screen.findByText("864", { exact: true });
  expect(screen.getByText("Registered users").parentElement.textContent).toContain("864");
  await user.click(screen.getAllByRole("button", { name: "Event performance" })[0]);
  expect(screen.getByRole("heading", { name: "Event performance" })).toBeTruthy();
  expect(screen.getByRole("table")).toBeTruthy();
  expect(await screen.findByText("Indie Music Festival")).toBeTruthy();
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

  await user.type(screen.getByLabelText("Event name"), "Test Showcase");
  await user.type(screen.getByLabelText("Venue"), "Main Hall");
  await user.type(screen.getByLabelText("Category ID"), "concert");
  fireEvent.change(screen.getByLabelText("Date and time"), { target: { value: "2027-06-20T19:00" } });
  await user.type(screen.getByLabelText("Ticket price"), "50");
  await user.type(screen.getByLabelText("Available seats"), "10");
  await user.click(screen.getByRole("button", { name: "Add event" }));

  await user.click(screen.getAllByRole("button", { name: "Event performance" })[0]);
  let eventRow = await screen.findByRole("row", { name: /Test Showcase/ });
  await user.click(within(eventRow).getByRole("button", { name: "Add seats" }));
  await user.type(screen.getByLabelText("Seats to add to Test Showcase"), "4");
  await user.click(within(eventRow).getByRole("button", { name: "Add", exact: true }));
  await waitFor(() => expect(eventRow.textContent).toContain("0 / 14"));

  await user.click(within(eventRow).getByRole("button", { name: "Edit" }));
  await user.click(screen.getAllByRole("button", { name: "Add an event" })[0]);
  const nameInput = screen.getByLabelText("Event name");
  await user.clear(nameInput);
  await user.type(nameInput, "Updated Showcase");
  await user.click(screen.getByRole("button", { name: "Save changes" }));
  await user.click(screen.getAllByRole("button", { name: "Event performance" })[0]);
  eventRow = await screen.findByRole("row", { name: /Updated Showcase/ });

  const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(true);
  await user.click(within(eventRow).getByRole("button", { name: "Delete" }));
  await waitFor(() => expect(screen.queryByText("Updated Showcase")).toBeNull());
  confirmSpy.mockRestore();
});

test("does not display a role dashboard until an account role is available", () => {
  render(<MemoryRouter initialEntries={["/dashboard"]}><App /></MemoryRouter>);

  expect(screen.getByRole("heading", { name: "Dashboard access is not available" })).toBeTruthy();
});

