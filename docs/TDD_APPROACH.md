# EventHub — Test-driven development

## Method
```mermaid
flowchart LR
 R[RED: failing test] --> G[GREEN: minimum implementation]
 G --> F[REFACTOR: improve design]
 F --> R
```

We defined service/controller behavior before implementation, used Mockito to isolate dependencies, and separated DTO mapping into dedicated classes. The development history contains the following actual commit examples from the shared Git log (hashes may differ after later changes):

| Commit | Description | Stage |
|---|---|---|
| 9791e39 | test: add failing user registration test | RED |
| c5c536d | feat: implement user registration service | GREEN |
| 47fe916 | refactor: extract user mapping into dedicated mapper | REFACTOR |
| d169e7c | test: add failing login endpoint tests | RED |
| 83018f9 | feat: implement login endpoint and credential error handling | GREEN |
| ddf402c | test: define event CRUD business requirements | RED |
| dadbd91 | feat: implement event CRUD business logic | GREEN |

### Screenshot evidence

**Actual passing test output from GREEN phase.**

![Green Phase](screenshots/green-phase.png)

## Test scenarios
| Module | Scenarios defined during development |
|---|---|
| Registration | Success, duplicate, validation, BCrypt byte limit, HTTP responses |
| Login | Valid/invalid credentials, JWT response, controller status |
| Security | Unauthenticated request, USER access, ADMIN-only access |
| Events | Create/update/delete, duplicate code, missing event, upcoming list |
| Search | Filtered list, empty result, no filters; actual database predicates need verification |
| Add seats | Success, zero, negative, null, missing event, overflow |
| Booking | Success, invalid quantity, insufficient seats, sold out, past event, missing user/event, exact capacity |
| History | Own bookings, empty list, correct user filter, cancelled bookings |
| Cancellation | Success, wrong owner, double cancellation, started event, missing booking, overflow |

## Test execution and reporting
From backend on Windows: `./mvnw.cmd clean verify` (PowerShell: ` .\mvnw.cmd clean verify`). Maven reports are under `target/surefire-reports/`. From frontend: `npm ci`, then `npm run test -- --run` if the package test script uses Vitest, and `npm run build`. Check package.json for exact scripts.

A final full-suite execution report is not available. Record actual command, date, commit hash, tests run, passed, failed, errors and skipped if executed. Historical RED screenshots were not retained; the repository commit history provides evidence of the development sequence. No final counts are asserted here. Add integration tests for real database locking and authorization as needed. The original security test failures were not independently confirmed resolved. Preserve complete AI conversations in prompts/ and describe actual AI usage in README; this document is not a substitute for original history. Verify AI co-author trailers against the assessment instructions.

### Screenshot evidence

## Event deletion regression checks
The latest reported implementation replaces the earlier conflict policy with permanent dependent deletion. Verify the following against the final commit; these are expected outcomes, not confirmed test results.

| Scenario | Expected result |
|---|---|
| Admin deletes event without bookings | 204 |
| Admin deletes event with confirmed or cancelled bookings | 204; all related rows removed |
| Missing event | 404 |
| Normal user / unauthenticated request | 403 / 401 |
| Failure deleting event after dependent deletion | Transaction rolls back |
| Unrelated event and booking records | Unchanged |
| Frontend confirmation and mock mode | Warns about permanent deletion; mock removes related bookings |

Rerun backend and frontend suites; earlier passing counts predate this policy and must not be reused as final evidence.

> Documentation basis: development conversation and agreed implementation. Final repository and live behavior have not been independently audited. Verify configuration and test results before submission. Spring Boot is outside the assessment’s listed backend frameworks unless approved.
