# EventHub — System architecture

## Requirement and design
Build a persistent, authenticated event ticket booking system with separate user and administrator workflows. We separated the React client from the Spring Boot REST backend so UI, business rules and persistence can evolve independently.

```mermaid
flowchart TD
 U[User or Admin] --> UI[React / Tailwind UI]
 UI --> H[Hooks and services]
 H --> API[Fetch HTTP client]
 API --> S[Spring Security filter chain]
 S --> C[REST controllers]
 C --> B[Business services]
 B --> R[Spring Data JPA repositories]
 B --> M[DTO mappers]
 R --> ORM[Hibernate / JDBC / HikariCP]
 ORM --> DB[(TiDB Cloud)]
 M --> C
 C -->|JSON response| API
 API --> H
 H --> UI
```

## Responsibilities
| Layer | Responsibility |
|---|---|
| React pages/components | Render forms, event listings and dashboards |
| Hooks/services/API client | Manage UI state, request orchestration and Bearer headers |
| Security | Validate JWT and authorize endpoints |
| Controllers | HTTP routing, DTO validation and status codes |
| Services | Business rules, transactions and ownership checks |
| Repositories | Data access and locking |
| Entities | Persistent data model |
| DTOs/mappers | Explicit request and response contracts; exclude passwords |
| Exception advice | Translate application exceptions to HTTP responses |
| Specifications | Compose dynamic event search predicates |

### Screenshot evidence

**IDE backend package tree under src/main/java.**

![Backend Structure](screenshots/backend-structure.png)

**IDE frontend src folder tree.**

![Frontend Structure](screenshots/frontend-structure.png)

## Design decisions
Constructor injection makes dependencies explicit and supports Mockito tests. Separating mapping from business logic supports single responsibility. Repository and PasswordEncoder interfaces reduce coupling. Transactions group booking and seat changes atomically. EventService also coordinates BookingRepository and EventRepository to remove dependent bookings before deleting an event in one transaction. Security failures before MVC are handled by Spring Security, not necessarily controller advice.

## Request example
Admin submits event JSON → JWT validation → ADMIN check → EventController validates EventRequest → EventService checks unique code → EventMapper creates entity → EventRepository saves → mapper returns EventResponse → HTTP 201.

## Deployment topology
```mermaid
flowchart LR
 G[GitHub] --> V[Vercel React]
 G --> R[Render Docker Spring Boot]
 V -->|HTTPS REST| R
 R -->|TLS JDBC| T[(TiDB Cloud)]
```

Stack: Java 21, Spring Boot, Spring Security, Spring Data JPA, Hibernate, Jakarta Validation, Maven, React, Tailwind, JUnit, Mockito, Docker. Deployment and CI verification are described separately.

> Documentation basis: development conversation and agreed implementation. Final repository and live behavior have not been independently audited. Verify configuration and test results before submission. Spring Boot is outside the assessment’s listed backend frameworks unless approved.
