# CampusFix integration plan

## Backend

- Folder: `services/campusfix-api`
- Run: `npm run dev -w @campusfix/api`
- Port: `3000`
- Build: `npm run build -w @campusfix/api`
- Test: `npm test -w @campusfix/api`
- Health: `GET /api/health`

## Frontend

- Folder: `services/campusfix-web`
- Dev: `npm --prefix services/campusfix-web run dev`
- Build: `npm --prefix services/campusfix-web run build`
- Test: `npm --prefix services/campusfix-web test`
- API seam: change `services/campusfix-web/src/api/index.ts` from `mockClient` to `liveClient`
- Live client: `services/campusfix-web/src/api/liveClient.ts`
- Delete after live wiring:
  - `services/campusfix-web/src/api/mockClient.ts`
  - `services/campusfix-web/src/mocks/data.ts`
  - `services/campusfix-web/src/api/previewState.ts`
  - `services/campusfix-web/src/components/PreviewStateSwitcher.tsx`
  - Remove the `PreviewStateSwitcher` import/render from `services/campusfix-web/src/App.tsx`
- Keep `services/campusfix-web/src/api/types.ts`; it is the client interface and imports shared domain types.

## API inventory

- `GET /api/health`
- `GET /api/dashboard`
- `GET /api/requests`
- `POST /api/requests`
- `GET /api/requests/:id`
- `PATCH /api/requests/:id`
- `PATCH /api/requests/:id/status`

## Database

- Type: PostgreSQL 17 (local Docker Compose service `postgres`)
- Migration format: ordered raw SQL
- Migration directory: `services/campusfix-api/migrations`
- Connection variables: `DATABASE_URL`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`
- Create the request and workflow-event schema migrations.
- **Do not create seed data.**
- Apply migrations to the local Docker database before endpoint probes.

## Shared contracts

- Package: `services/shared`
- Import alias/package: `@campusfix/shared`
- Types: `services/shared/types`
- Zod schemas: `services/shared/schemas`
- Build first: `npm run build -w @campusfix/shared`

## Services

- Essential: PostgreSQL, Express API, React web app, shared contract package
- Enhancement: none

## Integration checklist

- Create and apply PostgreSQL migrations with no seed data.
- Start PostgreSQL and API; probe every route and response/error shape.
- Swap the one-file frontend API seam and remove preview-only mock/state files.
- Verify create, list, detail, dashboard, update, and allowed status transition flows end-to-end.
- Run root build and all tests.
