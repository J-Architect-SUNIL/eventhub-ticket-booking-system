import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { expect, test } from "vitest";
import App from "../App.jsx";
import DashboardPage from "./DashboardPage.jsx";

test("renders the user dashboard for a user role", () => {
  render(<MemoryRouter><DashboardPage user={{ role: "user", name: "Avery Chen", email: "avery@example.com" }} /></MemoryRouter>);

  expect(screen.getByRole("heading", { name: "Welcome back, Avery Chen" })).toBeTruthy();
  expect(screen.getByRole("heading", { name: "My upcoming tickets" })).toBeTruthy();
  expect(screen.getByText("avery@example.com")).toBeTruthy();
});

test("renders the admin dashboard for an admin role", () => {
  render(<MemoryRouter><DashboardPage user={{ role: "admin", name: "Alex Admin" }} /></MemoryRouter>);

  expect(screen.getByRole("heading", { name: "Welcome, Alex Admin" })).toBeTruthy();
  expect(screen.getByRole("heading", { name: "Event performance" })).toBeTruthy();
  expect(screen.getByRole("table")).toBeTruthy();
});

test("does not display a role dashboard until an account role is available", () => {
  render(<MemoryRouter initialEntries={["/dashboard"]}><App /></MemoryRouter>);

  expect(screen.getByRole("heading", { name: "Dashboard access is not available" })).toBeTruthy();
});

