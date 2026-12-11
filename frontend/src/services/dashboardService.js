import { dashboardApi } from "../api/dashboardApi.js";

const withDate = (event) => ({ ...event, startsAt: new Date(event.startsAt) });

export async function getUserDashboard(credentials) {
  const dashboard = await dashboardApi.fetchUserDashboard(credentials);
  return {
    ...dashboard,
    bookings: dashboard.bookings.map((booking) => ({ ...booking, event: withDate(booking.event) })),
    savedEvents: dashboard.savedEvents.map(withDate),
  };
}

export async function getAdminDashboard(credentials) {
  const dashboard = await dashboardApi.fetchAdminDashboard(credentials);
  return {
    ...dashboard,
    events: dashboard.events.map(withDate),
  };
}

export function cancelBooking(credentials) {
  return dashboardApi.cancelBooking(credentials);
}
