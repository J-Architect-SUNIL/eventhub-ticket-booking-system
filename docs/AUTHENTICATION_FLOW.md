# EventHub — Authentication and authorization

The captures show authentication forms, decoded token claims and two protected API responses.

## Registration

Create-account form with name, email, password and confirmation fields.

![Registration](screenshots/registration.png)

## Login

Login form with email and password fields.

![Login](screenshots/login.png)

## JWT claims

Browser console displays decoded JWT claims with subject and user ID redacted.

![JWT claims](screenshots/jwt-payload.png)

## Unauthorized request

GET `/api/events` on Render with No Auth returns 401 Unauthorized.

![Unauthorized request](screenshots/unauthorized-401.png)

## Forbidden request

POST `/api/events` on Render returns 403 Forbidden. The token role is not visible in this capture.

![Forbidden request](screenshots/forbidden-403.png)
