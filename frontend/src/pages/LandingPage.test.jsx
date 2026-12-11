import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { expect, test } from "vitest";
import LandingPage from "./LandingPage.jsx";

const eventsRegion = () => within(screen.getByRole("region", { name: /upcoming events/i }));
const renderLandingPage = () => render(<MemoryRouter><LandingPage /></MemoryRouter>);

test("loads events, filters by category and by search, and shows sold-out state", async () => {
  const u = userEvent.setup();
  renderLandingPage();
  expect(await eventsRegion().findByText("Indie Music Festival")).toBeTruthy();
  expect(eventsRegion().getByRole("button", { name: "Sold out" }).disabled).toBe(true);
  expect(eventsRegion().queryByText("Last Night at the Opera")).toBeNull(); // already started

  await u.click(screen.getByRole("button", { name: "Conferences" }));
  expect(eventsRegion().queryByText("Indie Music Festival")).toBeNull();
  expect(eventsRegion().getByText("Future Tech Summit")).toBeTruthy();

  await u.click(screen.getByRole("button", { name: "All" }));
  await u.type(screen.getByLabelText("Search events"), "kolkata");
  await u.click(screen.getByRole("button", { name: "Search" }));
  expect(eventsRegion().getByText("An Evening of Stories")).toBeTruthy();
  expect(eventsRegion().queryByText("Champions Arena")).toBeNull();
});

test("Book shows the coming-soon toast", async () => {
  const u = userEvent.setup();
  renderLandingPage();
  await eventsRegion().findByText("Indie Music Festival");
  await u.click(eventsRegion().getAllByRole("button", { name: "Book" })[0]);
  expect(screen.getByRole("status").textContent).toMatch(/next step/i);
});
