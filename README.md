# CampusFix

CampusFix is a local-first campus maintenance operations console. It combines a React/Fluent UI SPA, an Express API, and PostgreSQL with transparent priority scoring.

## Local setup

1. Copy `.env.example` to `.env`.
2. Run `npm install`.
3. Start PostgreSQL with `docker compose up -d postgres`.
4. Apply the database migrations with `npm run migrate`.
5. Start the API with `npm run dev:api`.
6. Start the web app with `npm run dev:web`.

## Commands

- `npm run build` — build shared types, API, and web app
- `npm test` — run API and web unit tests
- `npm run migrate` — apply pending PostgreSQL migrations
- `npm run dev:api` — API at `http://localhost:3000`
- `npm run dev:web` — Vite dev server (normally `http://localhost:5173`)

## Priority model

`severity × 10 + safety impact × 15 + min(age in days, 30)`

Bands: Critical 85+, High 60–84, Medium 35–59, Low below 35.
