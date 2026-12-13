# Screenshot capture checklist

Save all images in `EventHub/docs/screenshots/` with exact lowercase filenames. References are preinserted. Missing images will show as broken links until uploaded. Capture genuine results only; if evidence is unavailable, remove its image reference or mark it unavailable. Mask credentials, JWTs, password hashes, personal data and secrets.

| Done | Filename | Capture | Document |
|---|---|---|---|
| ☐ | `api-register.png` | Postman POST /api/auth/register, 201; mask password | `API_DOCUMENTATION.md` |
| ☐ | `api-login.png` | Postman POST /api/auth/login, 200; mask password and token | `API_DOCUMENTATION.md` |
| ☐ | `api-create-event.png` | Postman POST /api/events, 201 | `API_DOCUMENTATION.md` |
| ☐ | `api-get-events.png` | Postman GET /api/events, 200 | `API_DOCUMENTATION.md` |
| ☐ | `api-search-events.png` | Postman GET /api/events/search with filters, 200 | `API_DOCUMENTATION.md` |
| ☐ | `api-update-event.png` | Postman PUT /api/events/{id}, 200 | `API_DOCUMENTATION.md` |
| ☐ | `api-delete-event.png` | Postman DELETE /api/events/{id}, 204, event with bookings | `API_DOCUMENTATION.md` |
| ☐ | `api-add-seats.png` | Postman POST /api/events/{id}/add-seats, 200 | `API_DOCUMENTATION.md` |
| ☐ | `api-book-tickets.png` | Postman POST /api/events/{id}/book, 201 | `API_DOCUMENTATION.md` |
| ☐ | `api-my-bookings.png` | Postman GET /api/bookings/me, 200 | `API_DOCUMENTATION.md` |
| ☐ | `api-cancel-booking.png` | Postman POST /api/bookings/{id}/cancel, 200 | `API_DOCUMENTATION.md` |
| ☐ | `backend-structure.png` | IDE backend package tree under src/main/java | `ARCHITECTURE.md` |
| ☐ | `frontend-structure.png` | IDE frontend src folder tree | `ARCHITECTURE.md` |
| ☐ | `registration.png` | Browser registration form or success state | `AUTHENTICATION_FLOW.md` |
| ☐ | `login.png` | Browser login screen or successful login | `AUTHENTICATION_FLOW.md` |
| ☐ | `jwt-payload.png` | Locally decoded JWT claims, redact email and never show full token | `AUTHENTICATION_FLOW.md` |
| ☐ | `unauthorized-401.png` | Postman protected GET without token, 401 | `AUTHENTICATION_FLOW.md` |
| ☐ | `forbidden-403.png` | Postman admin-only request with USER token, 403 | `AUTHENTICATION_FLOW.md` |
| ☐ | `book-tickets.png` | Browser ticket quantity selection | `BOOKING_MANAGEMENT_FLOW.md` |
| ☐ | `booking-success.png` | Browser successful booking | `BOOKING_MANAGEMENT_FLOW.md` |
| ☐ | `insufficient-seats.png` | Postman rejected quantity exceeding available seats, 400 | `BOOKING_MANAGEMENT_FLOW.md` |
| ☐ | `my-bookings.png` | Browser own booking history | `BOOKING_MANAGEMENT_FLOW.md` |
| ☐ | `cancel-booking.png` | Browser cancelled booking status | `BOOKING_MANAGEMENT_FLOW.md` |
| ☐ | `restored-seats.png` | Event seat count after cancellation; show corresponding before count if possible | `BOOKING_MANAGEMENT_FLOW.md` |
| ☐ | `users-table.png` | TiDB users table column structure, no password hashes | `DATABASE_DESIGN.md` |
| ☐ | `events-table.png` | TiDB events table column structure | `DATABASE_DESIGN.md` |
| ☐ | `bookings-table.png` | TiDB bookings table column structure and foreign keys | `DATABASE_DESIGN.md` |
| ☐ | `render-deployment.png` | Render service live status or successful deploy logs; no secrets | `DEPLOYMENT.md` |
| ☐ | `vercel-deployment.png` | Vercel successful production deployment | `DEPLOYMENT.md` |
| ☐ | `landing-page.png` | Live frontend landing page | `DEPLOYMENT.md` |
| ☐ | `mobile-responsive.png` | Live frontend in mobile viewport | `DEPLOYMENT.md` |
| ☐ | `admin-dashboard.png` | Browser admin dashboard | `EVENT_MANAGEMENT_FLOW.md` |
| ☐ | `create-event.png` | Browser create event form or successful creation | `EVENT_MANAGEMENT_FLOW.md` |
| ☐ | `update-event.png` | Browser edited event and success state | `EVENT_MANAGEMENT_FLOW.md` |
| ☐ | `user-dashboard.png` | Browser user dashboard with upcoming events | `EVENT_MANAGEMENT_FLOW.md` |
| ☐ | `search-events.png` | Browser filters and matching results | `EVENT_MANAGEMENT_FLOW.md` |
| ☐ | `delete-event.png` | Browser deletion success or event removed | `EVENT_MANAGEMENT_FLOW.md` |
| ☐ | `add-seats.png` | Browser updated seat count after adding seats | `EVENT_MANAGEMENT_FLOW.md` |
| ☐ | `green-phase.png` | Actual passing test output from GREEN phase | `TDD_APPROACH.md` |


## Additional evidence for the updated deletion policy
| Done | Filename | Capture | Document |
|---|---|---|---|
| ☐ | `delete-event-confirmation.png` | Admin confirmation warning before deleting disposable event | `EVENT_MANAGEMENT_FLOW.md` |

Replace old deletion screenshots and refresh deployment evidence. Full-suite test results and CI screenshots are not included; no CI workflow was implemented. Historical RED evidence is available through commit history rather than a screenshot. Other screenshots can remain if still accurate. No 409 deletion-conflict screenshot is required.