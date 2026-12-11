/** Fake backend rows, shaped like the API contract (DTOs). Dates are relative so they stay upcoming. */
const at = (days, hour) => { const d = new Date(Date.now() + days * 864e5); d.setHours(hour, 0, 0, 0); return d.toISOString(); };

export const EVENT_DTOS = [
  { id: 1, eventCode: "EV001", name: "Indie Music Festival", venue: "Riverfront Arena, Bengaluru", category: "concert", dateTime: at(6, 19), ticketPrice: 799, seatsAvailable: 120 },
  { id: 2, eventCode: "EV002", name: "Future Tech Summit", venue: "Convention Center, Hyderabad", category: "conference", dateTime: at(9, 9), ticketPrice: 1499, seatsAvailable: 85 },
  { id: 3, eventCode: "EV003", name: "Champions Arena", venue: "City Stadium, Mumbai", category: "sports", dateTime: at(14, 18), ticketPrice: 599, seatsAvailable: 240 },
  { id: 4, eventCode: "EV004", name: "An Evening of Stories", venue: "Metro Theatre, Kolkata", category: "theatre", dateTime: at(19, 19), ticketPrice: 399, seatsAvailable: 45 },
  { id: 5, eventCode: "EV005", name: "Sunset Sessions Live", venue: "Salt Lake Open Air, Kolkata", category: "concert", dateTime: at(22, 18), ticketPrice: 999, seatsAvailable: 0 },
  { id: 6, eventCode: "EV006", name: "Product Design Day", venue: "Tech Hub, Pune", category: "conference", dateTime: at(27, 10), ticketPrice: 1299, seatsAvailable: 60 },
  { id: 7, eventCode: "EV007", name: "Last Night at the Opera", venue: "Academy of Fine Arts, Kolkata", category: "theatre", dateTime: at(-1, 19), ticketPrice: 699, seatsAvailable: 25 },
];

export const MOCK_CATEGORY_DTOS = [
  { id: "concert", name: "Concerts" },
  { id: "conference", name: "Conferences" },
  { id: "sports", name: "Sports" },
  { id: "theatre", name: "Theatre" },
];

export const MOCK_ACCOUNTS = [
  {
    email: "demo.user@eventhub.test",
    password: "user12345",
    user: { id: "demo-user-001", role: "user", name: "Maya Chen", email: "demo.user@eventhub.test" },
  },
  {
    email: "demo.admin@eventhub.test",
    password: "admin12345",
    user: { id: "demo-admin-001", role: "admin", name: "Alex Admin", email: "demo.admin@eventhub.test" },
  },
];

export const MOCK_USER_DASHBOARDS = {
  "demo-user-001": {
    bookingRecords: [{ eventId: 1, reference: "EH-20481", tickets: 2 }, { eventId: 3, reference: "EH-20516", tickets: 1 }],
    savedEventIds: [2, 4, 6],
    eventsAttended: 4,
  },
};

export const MOCK_ADMIN_METRICS = {
  ticketBookings: 1248,
  registeredUsers: 864,
  grossTicketSales: 840000,
};

export const MOCK_ADMIN_EVENT_STATS = [
  { eventId: 1, bookings: 428, capacity: 600, status: "Published" },
  { eventId: 2, bookings: 315, capacity: 450, status: "Published" },
  { eventId: 3, bookings: 176, capacity: 500, status: "Review" },
  { eventId: 4, bookings: 0, capacity: 45, status: "Published" },
  { eventId: 5, bookings: 300, capacity: 300, status: "Published" },
  { eventId: 6, bookings: 0, capacity: 60, status: "Published" },
  { eventId: 7, bookings: 0, capacity: 25, status: "Completed" },
];
