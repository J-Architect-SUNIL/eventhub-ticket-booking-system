# EventHub — Authentication and authorization

## Registration
Public endpoint accepts name, email and password, not role. Validate fields and BCrypt byte limit, check duplicate email, map to entity, hash password, assign USER, persist, return safe DTO.

```mermaid
flowchart TD
 A[Registration form] --> B[AuthController / Valid DTO]
 B --> C{Valid input?}
 C -->|No| D[400]
 C -->|Yes| E[AuthService / UserRepository]
 E --> F{Email exists?}
 F -->|Yes| G[409]
 F -->|No| H[UserMapper and BCrypt encode]
 H --> I[Assign USER and save]
 I --> J[UserResponse / 201]
```

### Screenshot evidence

**Browser registration form or success state.**

![Registration](screenshots/registration.png)

## Login
```mermaid
sequenceDiagram
 participant UI as React
 participant C as AuthController
 participant S as AuthService
 participant A as AuthenticationManager
 participant P as DaoAuthenticationProvider
 participant U as CustomUserDetailsService
 participant R as UserRepository
 UI->>C: email and password
 C->>S: validated LoginRequest
 S->>A: authentication token
 A->>P: authenticate
 P->>U: loadUserByUsername
 U->>R: findByEmailIgnoreCase
 R-->>U: User
 U-->>P: UserDetails with hash and role
 P->>P: BCrypt matches
 alt invalid credentials
 P-->>A: authentication exception
 A-->>S: failure
 S-->>UI: 401 via exception handler
 else valid credentials
 P-->>A: authenticated principal
 A-->>S: success
 S->>R: retrieve user for response
 S->>S: JwtService signs token
 S-->>C: AuthResponse
 C-->>UI: 200 token and user
 end
```

BCrypt uses salted one-way hashing, not encryption. Password hashes never appear in UserResponse. JWT is signed with HS256 using a Base64-decoded secret; claims include issuer eventhub, subject email, userId, role, issued-at and expiration. Payload is not encrypted. Original expiration was 900 seconds; confirm deployed value.

### Screenshot evidence

**Browser login screen or successful login.**

![Login](screenshots/login.png)

**Locally decoded JWT claims, redact email and never show full token.**

![Jwt Payload](screenshots/jwt-payload.png)

## Protected requests
```mermaid
flowchart TD
 A[Fetch client / Bearer token] --> B[BearerTokenAuthenticationFilter]
 B --> C[JwtAuthenticationProvider / JwtDecoder]
 C --> D{Signature issuer expiry valid?}
 D -->|No| E[401]
 D -->|Yes| F[JwtAuthenticationConverter]
 F --> G[SecurityContext]
 G --> H{Required authority?}
 H -->|No| I[403]
 H -->|Yes| J[Controller and service]
```

The converter maps role claim to ROLE_USER or ROLE_ADMIN. SecurityConfig permits registration/login, requires ADMIN for event create/update/delete/add seats, and authenticates other endpoints. Booking cancellation additionally checks ownership, even for admins. Frontend sessionStorage holds the token; expired sessions require login again. This is stateless authentication; no refresh-token flow was established. Session storage is accessible to same-origin scripts, so XSS prevention matters. Never expose JWT secret or real credentials in docs.

### Screenshot evidence

**Postman protected GET without token, 401.**

![Unauthorized 401](screenshots/unauthorized-401.png)

**Postman admin-only request with USER token, 403.**

![Forbidden 403](screenshots/forbidden-403.png)


> Documentation basis: development conversation and agreed implementation. Final repository and live behavior have not been independently audited. Verify configuration and test results before submission. Spring Boot is outside the assessment’s listed backend frameworks unless approved.
