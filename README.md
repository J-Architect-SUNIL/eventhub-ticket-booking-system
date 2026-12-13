# EventHub — Event Ticket Booking System

EventHub is a full-stack event ticket booking application built for the Incubyte TDD Kata. It allows users to discover upcoming events, search and filter them, book tickets and manage their bookings. Administrators can manage events and available seats.

**Live application:** [EventHub](https://eventhub-book.vercel.app/)  
**Backend:** [Render API](https://eventhub-tdtk.onrender.com/)  
**Repository:** [GitHub](https://github.com/J-Architect-SUNIL/eventhub-ticket-booking-system)

![EventHub landing page](docs/screenshots/landing-page.png)

## Technology stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, HTML5, CSS3, Tailwind CSS |
| Backend | Java 21, Spring Boot, Spring MVC |
| Persistence | Spring Data JPA, Hibernate, TiDB Cloud (MySQL-compatible) |
| Security | Spring Security, JWT, BCrypt |
| Testing | JUnit, Mockito, Spring Boot Test |
| Deployment | Vercel, Render, Docker |
| Version control | Git, GitHub |

**Assessment technology deviation:** I selected Java and Spring Boot for the backend because it aligns with my Java backend learning and development goals. Spring Boot is not among the backend frameworks listed in the kata. This is a deviation from the specified technology requirement, not a claim of compliance or approval.

## Features

### User

- Register and log in using token-based authentication.
- Browse upcoming events and filter by name, venue, category, date or price.
- Select ticket quantity and book available seats.
- View personal bookings and cancel eligible bookings.

### Administrator

- Create, update and delete events.
- Add available seats to an event.
- Manage event inventory through the admin dashboard.
- Event deletion permanently removes associated bookings as well as the event.

## Architecture

```mermaid
flowchart LR
    UI[React SPA] --> HTTP[HTTP API client]
    HTTP --> SEC[Spring Security and JWT]
    SEC --> C[REST controllers]
    C --> S[Services]
    S --> R[JPA repositories]
    R --> DB[(TiDB Cloud)]
```

Controllers handle HTTP requests, services contain business logic, repositories manage persistence, DTOs define API payloads, and mappers separate entity and response representations. Centralized exception handling and validation support consistent request processing.

```text
EventHub/
├── backend/          Spring Boot application and tests
├── frontend/         React application
├── docs/             Technical documentation and screenshots
└── README.md         Project overview and setup
```

AI conversation records must be included separately in `prompts/` at the repository root as required by the assessment.

## Database design

The application uses persistent relational storage, rather than an in-memory database.

```mermaid
erDiagram
    USERS ||--o{ BOOKINGS : makes
    EVENTS ||--o{ BOOKINGS : contains
```

- **Users:** ID, name, email, password hash and role.
- **Events:** ID, unique event code, name, venue, category, date and time, ticket price and available seats.
- **Bookings:** ID, user, event, ticket quantity, total price, booking time and status.

See [Database design](docs/DATABASE_DESIGN.md) for captured table structures.

## Local setup

### Prerequisites

- Java 21 and Git.
- Node.js 22 and npm (recommended development version).
- An accessible TiDB or compatible MySQL database and its credentials.
- Maven Wrapper included in the backend project.

### 1. Clone the repository

```bash
git clone https://github.com/J-Architect-SUNIL/eventhub-ticket-booking-system.git
cd eventhub-ticket-booking-system
```

### 2. Configure the backend

Create a database named `eventhub` using your database provider's SQL console. For TiDB Cloud, configure network access and use the JDBC connection details supplied by the provider.

Create `backend/.env` with your own values:

```properties
DB_URL=jdbc:mysql://YOUR_HOST:4000/eventhub?sslMode=VERIFY_IDENTITY
DB_USERNAME=YOUR_DATABASE_USERNAME
DB_PASSWORD=YOUR_DATABASE_PASSWORD
JWT_SECRET=YOUR_BASE64_ENCODED_SECRET
FRONTEND_URL=http://localhost:5173
```

Generate a random Base64-encoded JWT signing secret of at least 32 bytes. For example, in PowerShell:

```powershell
$bytes = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($bytes)
[Convert]::ToBase64String($bytes)
$rng.Dispose()
```

Never commit the `.env` file or real credentials. The database URL above is a TiDB example; adjust host, port and TLS settings for your provider.

### 3. Run the backend

Windows PowerShell:

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

Linux/macOS:

```bash
cd backend
./mvnw spring-boot:run
```

Default backend URL: `http://localhost:8080`.

### 4. Run the frontend

Open a separate terminal from the repository root. Create `frontend/.env.local`:

```properties
VITE_API_URL=http://localhost:8080
```

```bash
cd frontend
npm ci
npm run dev
```

Open `http://localhost:5173`. If the development server selects a different port, update the allowed frontend origin accordingly.

### 5. Create a local administrator

Register a user through the application, then promote that account using the database console (only in a database you administer):

```sql
UPDATE users SET role = 'ADMIN' WHERE email = 'your-admin@example.com';
```

Log in again to obtain a token containing the updated role. Public registration does not grant administrator privileges.

## REST API

Protected requests use `Authorization: Bearer <token>`.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register |
| POST | `/api/auth/login` | Public | Log in |
| POST | `/api/events` | Admin | Create event |
| GET | `/api/events` | Authenticated | Upcoming events |
| GET | `/api/events/search` | Authenticated | Search and filter |
| PUT | `/api/events/{id}` | Admin | Update event |
| DELETE | `/api/events/{id}` | Admin | Delete event and associated bookings |
| POST | `/api/events/{id}/book` | Authenticated | Book tickets |
| POST | `/api/events/{id}/add-seats` | Admin | Add seats |
| GET | `/api/bookings/me` | Authenticated | Personal bookings |
| POST | `/api/bookings/{id}/cancel` | Booking owner | Cancel booking |

Booking request: `{"tickets": 2}`. Add-seats request: `{"seats": 50}`.

See [API documentation](docs/API_DOCUMENTATION.md) for captured requests and responses.

## Business rules

The backend was designed to enforce the following rules:

- Event codes must be unique.
- Ticket quantities must be positive whole numbers and cannot exceed available seats.
- Events that have already started cannot be booked.
- Booking records preserve the total price calculated at booking time.
- Only the booking owner may cancel before the event starts; cancellation restores seats and cannot be repeated.
- Booking and cancellation operations use transactions to coordinate inventory and booking changes.
- Deleting an event removes its associated booking records within the same transaction. This is an intentional design choice and means those bookings no longer appear in booking history.

## Application screenshots

### Authentication

![Registration](docs/screenshots/registration.png)
![Login](docs/screenshots/login.png)

### Event discovery and booking

![Upcoming events](docs/screenshots/user-dashboard.png)
![Search events](docs/screenshots/search-events.png)
![Booking history](docs/screenshots/my-bookings.png)

### Administration

![Admin dashboard](docs/screenshots/admin-dashboard.png)
![Create event](docs/screenshots/create-event.png)

### Responsive layout

![Mobile layout](docs/screenshots/mobile-responsive.png)

## Testing and TDD

The development workflow used test-first service and controller scenarios, implementation and subsequent fixes. The repository commit history is the primary record of development order. Historical failing-test screenshots were not retained.

### Captured test report

| Suite | Result |
|---|---|
| Backend IDE test run | 51 passed; process exit code 0 |
| Complete frontend suite | Final results not recorded here |
| Coverage percentage | Not measured here |

![Captured backend test results](docs/screenshots/green-phase.png)

This is the available captured backend result, not a newly executed final test run. It does not establish coverage or the result of every possible regression scenario.

To reproduce backend tests from `backend/`:

```powershell
.\mvnw.cmd clean verify
```

On Linux/macOS use `./mvnw clean verify`. For frontend testing, consult the scripts in `frontend/package.json`; use the configured test script to run the suite. Record actual results rather than assuming success.

See [Testing and TDD](docs/TDD_APPROACH.md).

## Deployment

The frontend is hosted on Vercel, the backend on Render using its Dockerfile, and the database on TiDB Cloud.

- Vercel production environment: `VITE_API_URL=https://eventhub-tdtk.onrender.com`.
- Render environment: configure `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET` and `FRONTEND_URL=https://eventhub-book.vercel.app`.
- Render uses the `backend` root directory and the `main` branch. Vercel serves the frontend build.
- Render free instances can take time to wake after inactivity.
- No GitHub Actions CI execution is claimed.

See [Deployment documentation](docs/DEPLOYMENT.md).

## Technical documentation

| Document | Contents |
|---|---|
| [Architecture](docs/ARCHITECTURE.md) | Backend and frontend structure |
| [API documentation](docs/API_DOCUMENTATION.md) | Captured API operations |
| [Database design](docs/DATABASE_DESIGN.md) | Database tables |
| [Authentication flow](docs/AUTHENTICATION_FLOW.md) | Login, JWT and access control evidence |
| [Event management](docs/EVENT_MANAGEMENT_FLOW.md) | Event management UI |
| [Booking management](docs/BOOKING_MANAGEMENT_FLOW.md) | Booking and cancellation UI |
| [Testing and TDD](docs/TDD_APPROACH.md) | Captured test evidence |
| [Deployment](docs/DEPLOYMENT.md) | Hosting and responsive UI evidence |

## My AI Usage

### Tools used

**ChatGPT:** I used ChatGPT throughout the assessment for planning the backend, understanding Spring Security and JWT, designing DTOs and repositories, developing test-first service scenarios, implementing API logic, debugging integration problems, and preparing documentation. It provided code examples and suggested implementation changes, including booking transactions, cancellation rules and a native SQL locking query to address a TiDB/Hibernate compatibility issue. It also helped with Git commands, Docker configuration and deployment troubleshooting.

**GitHub Copilot:** I used Copilot for frontend generation and implementation assistance, including the landing page, React components, API integration, debugging and changes to the event deletion workflow. Copilot also assisted with test and documentation changes.

### Impact on my workflow

AI helped me break the project into smaller tasks and move from requirements to tests and implementation more quickly. It also helped identify integration problems that were not visible in mocked unit tests, such as database locking compatibility and deployment configuration. I used the suggestions as part of an iterative development workflow, running the application and checking API responses and UI behavior during development.

AI-generated suggestions were not automatically reliable. I encountered issues that required additional debugging and changes. The experience reinforced the importance of understanding generated code, checking it against requirements, testing real integrations, and keeping credentials out of shared artifacts. AI contributed directly to implementation and documentation, not just brainstorming.

### Transparency

AI-assisted commits use co-author attribution where recorded. The assessment requires the complete original AI conversations or public share links for every session in the root `prompts/` directory. These records are separate from this reflection; this README is not a substitute for them. Their completeness must be checked before submission.

## Author

**Sunil Kumar Swain** — [GitHub profile](https://github.com/J-Architect-SUNIL)
