import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import App from "../App.jsx";
import { authApi } from "../api/authApi.js";

beforeEach(() => sessionStorage.clear());
afterEach(() => vi.restoreAllMocks());

test("landing page auth links navigate between login and register", async () => {
  const user = userEvent.setup();
  render(<MemoryRouter><App /></MemoryRouter>);

  await user.click(screen.getAllByRole("link", { name: "Log in" })[0]);
  expect(screen.getByRole("heading", { name: "Log in to EventHub" })).toBeTruthy();

  await user.click(screen.getByRole("link", { name: "Create an account" }));
  expect(screen.getByRole("heading", { name: "Create your account" })).toBeTruthy();
  expect(screen.getByLabelText("Full name")).toBeTruthy();
});

test("register form checks matching passwords and sends valid details to the API", async () => {
  const user = userEvent.setup();
  render(<MemoryRouter initialEntries={["/register"]}><App /></MemoryRouter>);

  await user.type(screen.getByLabelText("Full name"), "Avery Eventgoer");
  await user.type(screen.getByLabelText("Email address"), "avery@example.com");
  await user.type(screen.getByLabelText("Password"), "password123");
  await user.type(screen.getByLabelText("Confirm password"), "different123");
  await user.click(screen.getByRole("button", { name: "Create account" }));
  expect(screen.getByRole("alert").textContent).toMatch(/passwords do not match/i);

  await user.clear(screen.getByLabelText("Confirm password"));
  await user.type(screen.getByLabelText("Confirm password"), "password123");
  await user.click(screen.getByRole("button", { name: "Create account" }));
  expect((await screen.findByRole("status")).textContent).toMatch(/account created/i);
});

test("mock user credentials open the user dashboard and sign out returns to login", async () => {
  const user = userEvent.setup();
  render(<MemoryRouter initialEntries={["/login"]}><App /></MemoryRouter>);

  expect(await screen.findByText("demo.user@eventhub.test")).toBeTruthy();
  await user.type(screen.getByLabelText("Email address"), "demo.user@eventhub.test");
  await user.type(screen.getByLabelText("Password"), "user12345");
  await user.click(screen.getByRole("button", { name: "Log in" }));

  expect(await screen.findByRole("heading", { name: "Welcome back, Maya Chen" })).toBeTruthy();
  await user.click(screen.getAllByRole("button", { name: "My bookings" })[0]);
  expect(screen.getByRole("heading", { name: "My bookings" })).toBeTruthy();
  await user.click(screen.getAllByRole("button", { name: "Explore events" })[0]);
  expect(await screen.findByText("Indie Music Festival")).toBeTruthy();

  await user.click(screen.getAllByRole("button", { name: "Sign out" })[0]);
  expect(screen.getByRole("heading", { name: "Log in to EventHub" })).toBeTruthy();
  expect(sessionStorage.getItem("eventhub-auth-session")).toBeNull();
});

test("mock admin credentials open the admin dashboard", async () => {
  const user = userEvent.setup();
  render(<MemoryRouter initialEntries={["/login"]}><App /></MemoryRouter>);

  await user.type(screen.getByLabelText("Email address"), "demo.admin@eventhub.test");
  await user.type(screen.getByLabelText("Password"), "admin12345");
  await user.click(screen.getByRole("button", { name: "Log in" }));

  expect(await screen.findByRole("heading", { name: "Welcome, Alex Admin" })).toBeTruthy();
  expect(await screen.findByRole("heading", { name: "Upcoming events" })).toBeTruthy();
  expect(await screen.findByText("Indie Music Festival")).toBeTruthy();
});

test("backend login role is normalized and the session survives returning to login", async () => {
  const user = userEvent.setup();
  vi.spyOn(authApi, "login").mockResolvedValue({
    token: "generated-jwt-token",
    user: { id: 1, name: "Sunil", email: "sunil@example.com", role: "USER" },
  });
  const firstRender = render(<MemoryRouter initialEntries={["/login"]}><App /></MemoryRouter>);

  await user.type(screen.getByLabelText("Email address"), "sunil@example.com");
  await user.type(screen.getByLabelText("Password"), "Password@123");
  await user.click(screen.getByRole("button", { name: "Log in" }));

  expect(await screen.findByRole("heading", { name: "Welcome back, Sunil" })).toBeTruthy();
  expect(JSON.parse(sessionStorage.getItem("eventhub-auth-session")).role).toBe("user");

  firstRender.unmount();
  render(<MemoryRouter initialEntries={["/login"]}><App /></MemoryRouter>);
  expect(await screen.findByRole("heading", { name: "Welcome back, Sunil" })).toBeTruthy();
});

test("expired API sessions return to login with a clear message", async () => {
  sessionStorage.setItem("eventhub-auth-session", JSON.stringify({
    id: 1,
    name: "Sunil",
    email: "sunil@example.com",
    role: "user",
    token: "expired-jwt-token",
  }));
  render(<MemoryRouter initialEntries={["/dashboard"]}><App /></MemoryRouter>);

  window.dispatchEvent(new Event("eventhub:auth-session-expired"));

  expect(await screen.findByRole("heading", { name: "Log in to EventHub" })).toBeTruthy();
  expect(screen.getByRole("alert").textContent).toMatch(/session has expired/i);
});
