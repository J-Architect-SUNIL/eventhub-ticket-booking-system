# EventHub — Database design

TiDB SQL Editor captures show the results of DESCRIBE statements. They establish column definitions and displayed key indicators, not foreign-key actions or transaction behavior.

## Users

DESCRIBE users: id, email, name, password and role. Email has a unique key indicator.

![Users](screenshots/users-table.png)

## Events

DESCRIBE events: id, category, date_time, event_code, name, seats_available, ticket_price and venue. Event code has a unique key indicator.

![Events](screenshots/events-table.png)

## Bookings

DESCRIBE bookings: id, booked_at, status, tickets, total_price, event_id and user_id. Status includes CANCELLED and CONFIRMED.

![Bookings](screenshots/bookings-table.png)
