# EventHub — Deployment

Frontend: https://eventhub-book.vercel.app/  
Backend: https://eventhub-tdtk.onrender.com/  
Repository: https://github.com/J-Architect-SUNIL/eventhub-ticket-booking-system

```mermaid
flowchart LR
 A[Push to GitHub main] --> B[Vercel frontend build]
 A --> C[Render Docker build]
 B --> D[React static deployment]
 C --> E[Spring Boot container]
 D -->|HTTPS / Bearer JWT| E
 E -->|TLS MySQL JDBC| F[(TiDB Cloud)]
```

## Backend
Render Web Service uses backend root and Docker runtime. Dockerfile builds with Maven and Java 21, then copies the packaged jar into a Java 21 runtime image. Render builds the image remotely; no local Docker Hub push is required. The build command used `-DskipTests`, so a successful image build is not test evidence.

| Variable | Purpose |
|---|---|
| DB_URL | MySQL-compatible JDBC URL with TLS |
| DB_USERNAME | Database user |
| DB_PASSWORD | Database password |
| JWT_SECRET | Base64 signing secret |
| FRONTEND_URL | https://eventhub-book.vercel.app |
| PORT | Render-provided HTTP port |

Use `server.port=${PORT:8080}` and `spring.config.import=optional:file:./.env[.properties]`. The mandatory .env import previously caused Render startup failure; optional import allows cloud environment variables instead. Do not commit .env files. Configure TiDB network access for backend egress and verify TLS.

### Screenshot evidence

**Render service live status or successful deploy logs; no secrets.**

![Render Deployment](screenshots/render-deployment.png)

## Frontend
Vercel uses frontend root, Vite build, and dist output. Set production `VITE_API_URL=https://eventhub-tdtk.onrender.com` and redeploy after changes. VITE variables are public build-time configuration, never secrets. Configure SPA fallback for deep links if required. Backend CORS allows the exact frontend origin, Authorization and Content-Type headers and relevant HTTP methods.

### Screenshot evidence

**Vercel successful production deployment.**

![Vercel Deployment](screenshots/vercel-deployment.png)

**Live frontend landing page.**

![Landing Page](screenshots/landing-page.png)

**Live frontend in mobile viewport.**

![Mobile Responsive](screenshots/mobile-responsive.png)

## Deployment automation and CI
GitHub-triggered hosting deployments are distinct from automated CI tests. A GitHub Actions CI workflow has not been implemented; no CI results are claimed. TiDB is the configured database; table structure evidence is in [DATABASE_DESIGN.md](DATABASE_DESIGN.md). Deployment links were provided by the developer; live login and booking were not independently tested by ChatGPT.

## Verification
Check Render startup logs, database connection, frontend Network request URL, CORS preflight, login, authenticated listing, booking and cancellation, admin access and responsive UI. Render free-tier cold starts can delay initial requests. Rotate any previously exposed credentials and redact logs before publishing. Document actual results and screenshots separately.

## Latest deletion-policy deployment check
Confirm Render and Vercel have deployed the latest merged commit before collecting evidence. Use a disposable event with bookings to verify 204, dependent row removal and the frontend warning. Do not delete real customer data for screenshots.

> Documentation basis: development conversation and agreed implementation. Final repository and live behavior have not been independently audited. Verify configuration and test results before submission. Spring Boot is outside the assessment’s listed backend frameworks unless approved.
