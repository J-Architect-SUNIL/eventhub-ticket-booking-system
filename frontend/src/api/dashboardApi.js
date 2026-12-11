import { API_URL, http } from "./httpClient.js";
import {
  EVENT_DTOS,
  MOCK_ADMIN_EVENT_STATS,
  MOCK_ADMIN_METRICS,
  MOCK_USER_DASHBOARDS,
} from "./mockData.js";

const mockRequest = (value) => new Promise((resolve) => setTimeout(() => resolve(value), 200));

const eventDetails = (eventId) => {
  const event = EVENT_DTOS.find((item) => String(item.id) === String(eventId));
  if (!event) throw new Error(`Mock event ${eventId} was not found.`);
  return {
    id: event.id,
    name: event.name,
    venue: event.venue,
    category: event.category,
    startsAt: event.dateTime,
    price: event.ticketPrice,
    seatsAvailable: event.seatsAvailable,
  };
};

export const dashboardApi = {
  fetchUserDashboard: ({ token, userId }) => {
    if (API_URL) return http("/api/users/me/dashboard", { token });

    const dashboard = MOCK_USER_DASHBOARDS[userId];
    if (!dashboard) return mockRequest(null).then(() => { throw new Error("No dashboard data is available for this account."); });
    return mockRequest({
      bookings: dashboard.bookingRecords.map((record) => ({
        id: record.reference,
        tickets: record.tickets,
        status: record.status || "confirmed",
        event: eventDetails(record.eventId),
      })),
      savedEvents: dashboard.savedEventIds.map(eventDetails),
      eventsAttended: dashboard.eventsAttended,
    });
  },

  fetchAdminDashboard: ({ token }) => {
    if (API_URL) return http("/api/admin/dashboard", { token });

    return mockRequest({
      metrics: {
        activeEvents: EVENT_DTOS.filter((event) => new Date(event.dateTime).getTime() > Date.now()).length,
        ticketBookings: MOCK_ADMIN_METRICS.ticketBookings,
        registeredUsers: MOCK_ADMIN_METRICS.registeredUsers,
        grossTicketSales: MOCK_ADMIN_METRICS.grossTicketSales,
      },
      events: EVENT_DTOS.map((event) => {
        const stats = MOCK_ADMIN_EVENT_STATS.find((item) => item.eventId === event.id);
        return {
        ...eventDetails(event.id),
        bookings: stats?.bookings ?? 0,
        capacity: stats?.capacity ?? event.seatsAvailable,
        status: stats?.status ?? "Published",
        };
      }),
    });
  },

  cancelBooking: ({ token, bookingId, userId }) => {
    if (API_URL) return http(`/api/bookings/${bookingId}/cancel`, { token, method: "POST" });
    const dashboard = MOCK_USER_DASHBOARDS[userId];
    const booking = dashboard?.bookingRecords.find((record) => record.reference === bookingId);
    if (!booking || booking.status === "cancelled") {
      return mockRequest(null).then(() => { throw new Error("This booking can’t be cancelled."); });
    }
    const event = EVENT_DTOS.find((item) => item.id === booking.eventId);
    if (!event || new Date(event.dateTime).getTime() <= Date.now()) {
      return mockRequest(null).then(() => { throw new Error("Past events can’t be cancelled."); });
    }
    booking.status = "cancelled";
    event.seatsAvailable += booking.tickets;
    const stats = MOCK_ADMIN_EVENT_STATS.find((item) => item.eventId === event.id);
    if (stats) stats.bookings = Math.max(0, stats.bookings - booking.tickets);
    MOCK_ADMIN_METRICS.ticketBookings = Math.max(0, MOCK_ADMIN_METRICS.ticketBookings - booking.tickets);
    MOCK_ADMIN_METRICS.grossTicketSales = Math.max(0, MOCK_ADMIN_METRICS.grossTicketSales - event.ticketPrice * booking.tickets);
    return mockRequest({ success: true });
  },
};
