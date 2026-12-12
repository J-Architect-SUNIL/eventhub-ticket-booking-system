import { dashboardApi } from "../api/dashboardApi.js";

const withDate = (event) => ({ ...event, startsAt: new Date(event.startsAt) });

export async function getUserDashboard(credentials) {
  const dashboard = await dashboardApi.fetchUserDashboard(credentials);
  return {
    ...dashboard,
    bookings: dashboard.bookings.map((booking) => ({
      ...booking,
      status: booking.status?.toLowerCase() || booking.status,
      event: withDate({
        ...booking.event,
        startsAt: booking.event.startsAt || booking.event.dateTime,
        price: booking.event.price ?? booking.event.ticketPrice,
      }),
    })),
  };
}

export function cancelBooking(credentials) {
  return dashboardApi.cancelBooking(credentials);
}
