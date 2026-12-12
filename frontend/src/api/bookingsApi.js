import { API_URL, http } from "./httpClient.js";
import { EVENT_DTOS, MOCK_ADMIN_EVENT_STATS, MOCK_ADMIN_METRICS, MOCK_USER_DASHBOARDS } from "./mockData.js";

const mockRequest = (value) => new Promise((resolve) => setTimeout(() => resolve(value), 200));
let nextReference = 20600;

export const bookingsApi = {
  fetchMyBookings: ({ token }) => {
    if (API_URL) return http("/api/bookings/me", { token });
    throw new Error("Personal booking history is available only with the backend.");
  },

  createBooking: ({ token, userId, eventId, quantity }) => {
    if (API_URL) {
      return http(`/api/events/${eventId}/book`, {
        token,
        method: "POST",
        body: JSON.stringify({ tickets: quantity }),
      });
    }
    const event = EVENT_DTOS.find((item) => String(item.id) === String(eventId));
    const dashboard = MOCK_USER_DASHBOARDS[userId];
    if (!event || !dashboard) return mockRequest(null).then(() => { throw new Error("Unable to create this booking."); });
    if (!Number.isInteger(quantity) || quantity < 1) {
      return mockRequest(null).then(() => { throw new Error("Select at least one ticket."); });
    }
    if (quantity > event.seatsAvailable) {
      return mockRequest(null).then(() => { throw new Error("There are not enough seats available."); });
    }
    const booking = {
      eventId: event.id,
      reference: `EH-${nextReference++}`,
      tickets: quantity,
      status: "confirmed",
    };
    dashboard.bookingRecords.push(booking);
    event.seatsAvailable -= quantity;
    const stats = MOCK_ADMIN_EVENT_STATS.find((item) => item.eventId === event.id);
    if (stats) stats.bookings += quantity;
    MOCK_ADMIN_METRICS.ticketBookings += quantity;
    MOCK_ADMIN_METRICS.grossTicketSales += event.ticketPrice * quantity;
    return mockRequest({ id: booking.reference, tickets: quantity, status: booking.status });
  },
};
