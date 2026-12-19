# Technology Stack and Technical Design

## Technology choices

| Layer | Technology | Why it was chosen |
|---|---|---|
| Language | TypeScript | One typed language across frontend, backend, and shared contracts |
| Frontend | React | Reusable components and state-driven pages |
| Build tool | Vite | Fast development and optimized production builds |
| UI library | Fluent UI | Accessible, consistent components |
| Routing | React Router | Client-side navigation |
| Backend | Node.js and Express | Lightweight, clear REST API development |
| Database | PostgreSQL | Relations, constraints, transactions, indexes, and SQL metrics |
| Validation | Zod | Runtime validation compatible with TypeScript |
| Tests | Vitest | Fast TypeScript-friendly test runner |
| API tests | Supertest | Tests Express routes without a separate server |
| UI tests | React Testing Library | Tests visible component behavior |
| Infrastructure | Docker Compose | Repeatable local PostgreSQL setup |
| Repository structure | npm workspaces | One installation and shared package |

## Why TypeScript and Zod are both needed

TypeScript catches errors during development, but its types do not exist at
runtime. An external client can still send invalid JSON. Zod validates actual
request bodies and query parameters when the API receives them.

## Why PostgreSQL instead of MongoDB

CampusFix has structured fields, strict ranges, a one-to-many relationship
between requests and history events, multi-step transactions, and analytical
queries. A relational database is therefore a natural fit.

## Why the priority model is rule-based

The project has no reliable labeled training dataset. A deterministic rule is
transparent, reproducible, easy to test, and safer to explain than an
unvalidated machine-learning model.

## Architecture

```mermaid
flowchart LR
    U[User] --> W[React Web App]
    W -->|HTTP and JSON| A[Express Routes]
    A --> Z[Zod Validation]
    A --> S[Request Service]
    S --> R[PostgreSQL Repository]
    R --> D[(PostgreSQL)]
```

The application has three main layers:

1. **Presentation:** React pages and reusable components
2. **Application:** Express routes, validation, and service rules
3. **Data:** Repository queries, migrations, and PostgreSQL

## Workspace structure

```text
services/
├── campusfix-web/   React frontend
├── campusfix-api/   Express API
└── shared/          Shared types and Zod schemas
```

The shared workspace prevents the frontend and backend from defining
incompatible API contracts.

## Backend responsibilities

- **Routes:** Handle HTTP input/output and call Zod schemas.
- **Service:** Enforce workflow rules and not-found behavior.
- **Repository:** Execute parameterized SQL and map database rows.
- **Error middleware:** Return a consistent error response.

Separating these concerns makes the code easier to understand and allows tests
to inject a fake repository.

## Frontend pages

| Route | Purpose |
|---|---|
| `/` | Dashboard |
| `/requests` | Filterable request list |
| `/requests/new` | Request form |
| `/requests/:id` | Request details, priority, history, and workflow |

The typed API client uses `fetch`, reads `VITE_API_URL`, builds filter query
parameters, and throws clear errors for unsuccessful responses.

## Database design

```mermaid
erDiagram
    MAINTENANCE_REQUESTS ||--o{ REQUEST_WORKFLOW_EVENTS : has
    MAINTENANCE_REQUESTS {
        uuid id PK
        text title
        text description
        text location
        text category
        smallint severity
        smallint safety_impact
        text status
        timestamptz created_at
        timestamptz updated_at
        timestamptz resolved_at
        timestamptz closed_at
    }
    REQUEST_WORKFLOW_EVENTS {
        uuid id PK
        uuid request_id FK
        text status
        text note
        timestamptz created_at
    }
```

The main table stores current state. The event table stores append-only workflow
history. Check constraints protect ranges and statuses. Foreign keys protect
relationships. Indexes support common filters, priority access, and history
retrieval.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Check API and database readiness |
| GET | `/api/dashboard` | Return metrics and priority queue |
| GET | `/api/requests` | Search, filter, sort, and paginate |
| POST | `/api/requests` | Create a request |
| GET | `/api/requests/:id` | Return details and history |
| PATCH | `/api/requests/:id` | Partially update request fields |
| PATCH | `/api/requests/:id/status` | Apply the next workflow status |

Important responses include `201` for creation, `404` for missing requests,
`409` for invalid transitions, `422` for validation failures, and `503` when
database health is degraded.

## Data integrity and security

- Zod validates API inputs.
- PostgreSQL constraints provide final data protection.
- SQL values use `$1`, `$2`, and other placeholders to prevent SQL injection.
- Sort expressions come from fixed server-defined options.
- Status update and history insertion run in one transaction.
- CORS allows the configured web origin.

## How the project was built

1. Defined the maintenance problem and limited the scope.
2. Selected a full TypeScript stack and relational database.
3. Created frontend, API, and shared npm workspaces.
4. Defined shared types and validation schemas.
5. Created migrations, constraints, relations, and indexes.
6. Implemented priority calculation as an independent function.
7. Built repository queries for CRUD, filters, metrics, and history.
8. Added service-level workflow validation.
9. Exposed REST endpoints through Express.
10. Built React pages and connected the live API client.
11. Added unit, API, health, and component tests.
12. Verified the complete test suite and production build.
