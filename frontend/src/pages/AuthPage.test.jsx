import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { expect, test } from "vitest";
import App from "../App.jsx";

test("landing page auth links navigate between login and register", async () => {
  const user = userEvent.setup();
  render(<MemoryRouter><App /></MemoryRouter>);

  await user.click(screen.getAllByRole("link", { name: "Log in" })[0]);
  expect(screen.getByRole("heading", { name: "Log in to EventHub" })).toBeTruthy();

  await user.click(screen.getByRole("link", { name: "Create an account" }));
  expect(screen.getByRole("heading", { name: "Create your account" })).toBeTruthy();
  expect(screen.getByLabelText("Full name")).toBeTruthy();
});

test("register form checks matching passwords and does not claim to create an account", async () => {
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
  expect(screen.getByRole("status").textContent).toMatch(/authentication is not connected/i);
});

test("demo user credentials open the user dashboard and sign out returns to login", async () => {
  const user = userEvent.setup();
  render(<MemoryRouter initialEntries={["/login"]}><App /></MemoryRouter>);

  await user.type(screen.getByLabelText("Email address"), "demo.user@eventhub.test");
  await user.type(screen.getByLabelText("Password"), "user12345");
  await user.click(screen.getByRole("button", { name: "Log in" }));

  expect(screen.getByRole("heading", { name: "Welcome back, Maya Chen" })).toBeTruthy();
  expect(screen.getByRole("heading", { name: "My upcoming tickets" })).toBeTruthy();

  await user.click(screen.getByRole("button", { name: "Sign out" }));
  expect(screen.getByRole("heading", { name: "Log in to EventHub" })).toBeTruthy();
});

test("demo admin credentials open the admin dashboard", async () => {
  const user = userEvent.setup();
  render(<MemoryRouter initialEntries={["/login"]}><App /></MemoryRouter>);

  await user.type(screen.getByLabelText("Email address"), "demo.admin@eventhub.test");
  await user.type(screen.getByLabelText("Password"), "admin12345");
  await user.click(screen.getByRole("button", { name: "Log in" }));

  expect(screen.getByRole("heading", { name: "Welcome, Alex Admin" })).toBeTruthy();
  expect(screen.getByRole("heading", { name: "Event performance" })).toBeTruthy();
});
