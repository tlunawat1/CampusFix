# Deployment guide

## Local

1. Copy `.env.example` to `.env`.
2. Install dependencies with `npm install`.
3. Start PostgreSQL with `docker compose up -d postgres`.
4. Apply migrations with `npm run migrate`.
5. Start the API with `npm run dev:api`.
6. In another terminal, start the SPA with `npm run dev:web`.

Open `http://localhost:5173`. The API runs at `http://localhost:3000`, and
`GET http://localhost:3000/api/health` reports application and database
readiness.

To stop the database, run `docker compose down`.

## Production considerations

- Store `DATABASE_URL` and credentials in a managed secret store.
- Use TLS for PostgreSQL and HTTPS at the public edge.
- Run migrations as a controlled release step before API rollout.
- Configure `WEB_ORIGIN` to the exact SPA origin.
- Deploy the built SPA as static assets and run the API with `npm start`.
- Add managed backups, health probes at `/api/health`, logging, and alerting.

No Azure infrastructure is provisioned by this scaffold.
