# Setup, Testing, and Deployment

## Prerequisites

- Node.js 22 or newer
- npm
- Docker Desktop or Docker Engine with Docker Compose

## Run locally

From the project root:

```powershell
Copy-Item .env.example .env
npm install
docker compose up -d postgres
npm run migrate
```

Start the API:

```powershell
npm run dev:api
```

In another terminal, start the frontend:

```powershell
npm run dev:web
```

Open `http://localhost:5173`. The API runs at
`http://localhost:3000`.

## Verify health

```powershell
Invoke-RestMethod http://localhost:3000/api/health
```

The expected result is API status `ok` and database status `up`.

## Automated validation

Run all tests:

```powershell
npm test
```

The focused tests cover:

- Priority calculation and band selection
- Database health behavior
- Bounded request-list responses
- Invalid request-body rejection
- Priority badge rendering

Create a production build:

```powershell
npm run build
```

This compiles the shared package and API, then type-checks and bundles the web
application.

## Manual test checklist

1. Open the empty dashboard.
2. Create a maintenance request.
3. Confirm it appears in the list.
4. Search and filter it.
5. Open its details and verify the score breakdown.
6. Move it from `Reported` to `Triaged`.
7. Confirm a history event was added.
8. Try to skip directly to `Resolved` and confirm rejection.
9. Complete the valid workflow.
10. Verify dashboard metrics update.
11. Stop PostgreSQL and confirm health reports degraded status.

## Stop local PostgreSQL

```powershell
docker compose down
```

## Production approach

A production environment should:

1. Host the built React files as static assets.
2. Run the compiled Express API.
3. Use managed PostgreSQL.
4. configure `DATABASE_URL`, `WEB_ORIGIN`, and `VITE_API_URL`.
5. Run migrations as a controlled release step.
6. Use HTTPS and PostgreSQL TLS.
7. Store credentials in a secret manager.
8. Add health probes, logs, alerts, and tested backups.

Before public use, add authentication, authorization, rate limiting, secure
headers, audit logging, monitoring, and broader automated tests.
