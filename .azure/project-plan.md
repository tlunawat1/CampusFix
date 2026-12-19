# Project Plan

**Status**: Approved
**Created**: 2026-12-18
**Mode**: NEW

---

## 1. Project Overview

**Goal**: Build CampusFix, a local-first campus maintenance request tracker that captures issues, computes a transparent deterministic priority score from severity, safety impact, and request age, supports a controlled status workflow, and gives campus operators a responsive dashboard and searchable request queue. The project is designed so that every module is independently testable.

**App Type**: SPA + API

**API Login**: No

**Mode**: NEW

**Deployment Plan**: No deployment plan found

---

## 2. Backend - Express

| Component | Technology |
|-----------|-----------|
| **Language** | TypeScript |
| **Runtime** | Node |
| **Framework** | Express |
| **Package Manager** | npm |
| **Test Runner** | vitest |
| **Mocking Library** | vi.mock |
| **Test Command** | npm test |
| **Orchestration** | docker-compose |

The API uses Zod validation, PostgreSQL access behind repository interfaces, and a deterministic scoring service. Priority score is `severity × 10 + safetyImpact × 15 + min(ageDays, 30)`, producing a 0–125 score with a returned component breakdown; bands are Critical (85+), High (60–84), Medium (35–59), and Low (below 35). The workflow is Reported → Triaged → In Progress → Resolved → Closed, with transition validation and timestamps. Errors follow the shared `{ error: { code, message, details } }` contract.

---

## 3. Frontend — Web App

| Component | Technology |
|-----------|-----------|
| **Language** | TypeScript |
| **Framework** | React + Vite |
| **Package Manager** | npm |
| **Test Runner** | vitest |
| **Mocking Library** | vi.mock |
| **Test Command** | npm test |

The SPA uses a typed API client, responsive Fluent UI components, client-side validation aligned with shared Zod schemas, and explicit loading, empty, error, and populated states. Focused tests cover priority presentation, filtering controls, request forms, and workflow actions.

---

## 4. Services Required

| Azure Service | Role in App | Environment Variable | Default Value (Local) | Classification |
|---------------|------------|---------------------|----------------------|----------------|
| PostgreSQL | Primary store for maintenance requests and workflow timestamps, running locally in Docker | `DATABASE_URL` | `postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@localhost:5432/campusfix` | Essential |

---

## 5. Prerequisites

### Run

| Tool | Service(s) | Installed | Version |
|------|------------|-----------|---------|
| Node.js | * | ✅ | 22.24.0 |
| npm | * | ✅ | 10.9.9 |
| Git | * | ✅ | 2.56.1.windows.2 |

### Debug

| Tool | Service(s) | Installed | Version |
|------|------------|-----------|---------|
| Docker Desktop / Docker Engine | CampusFix API | ✅ | 29.10.1 |
| Docker Compose | CampusFix API | ✅ | 5.8.1 |
| VS Code JavaScript Debugger (built in) | CampusFix API, CampusFix Web App | ✅ | Bundled with VS Code 1.151.0 |
| Docker VS Code extension (`ms-azuretools.vscode-docker`) | CampusFix API | ❓ | — |

Double-check that every tool marked ❓ is installed before local debugging.

---

## 6. Design System & UI

**Component Library**: Fluent UI v9
**Style Direction**: A calm, operations-focused campus console with compact data density, clear safety cues, subtle elevation, and 8px-rounded controls. Teal establishes trust and orientation while restrained orange highlights urgent maintenance and safety actions.
**Typography**: Segoe UI Variable, system-ui

### Color Palette

| Token | Hex | Usage |
|-------|-----|-------|
| `primary` | `#0F4C5C` | CampusFix identity, primary actions, links, and active navigation |
| `accent`  | `#E07A2D` | Urgent maintenance highlights, score emphasis, and safety callouts |
| `surface` | `#F5F7F8` | App canvas and quiet operational work areas |
| `text`    | `#17232A` | Request details, metrics, and form labels |
| `muted`   | `#60717A` | Timestamps, helper text, and secondary request metadata |
| `border`  | `#D8E0E4` | Table divisions, cards, filters, and field boundaries |

### Pages

| Page | Route | Purpose | Layout |
|------|-------|---------|--------|
| Dashboard | `/` | Summarize maintenance workload, safety urgency, and the highest-priority open requests. | `header, nav, main, hero, grid, table, footer` |
| Requests | `/requests` | Filter, sort, and page through all maintenance requests with visible priority and workflow status. | `header, nav, main, actions, table, footer` |
| New Request | `/requests/new` | Validate and submit a campus maintenance request with severity and safety inputs. | `header, nav, main, form, action-bar, footer` |
| Request Detail | `/requests/:id` | Explain one request's priority calculation and manage its allowed workflow transitions. | `header, nav, main, two-column(card-list+form), tabs, action-bar, footer` |

### Sample Content

Dashboard — workload metrics:
| Metric | Value | Context | State |
|--------|-------|---------|-------|
| Open requests | 37 | Across all campus buildings | Live |
| Critical priority | 6 | Score 85 or above | Needs attention |
| In progress | 14 | Assigned to maintenance teams | Active |
| Average resolution | 2.8 days | Resolved during the last 30 days | Improving |

Dashboard — priority queue:
| Request | Location | Priority | Status |
|---------|----------|----------|--------|
| Exposed wiring near chemistry lab sink | Science Block · Lab 204 | 108 · Critical | Triaged |
| Water leak above library reading area | Central Library · Level 2 | 92 · Critical | In Progress |
| Lift doors stalling between floors | Engineering Block · Lift B | 81 · High | Reported |
| Broken pathway light beside hostel gate | North Hostel · Gate 2 | 67 · High | Triaged |

Requests — maintenance request:
| Request | Category | Score | Status |
|---------|----------|-------|--------|
| Exposed wiring near chemistry lab sink | Electrical | 108 · Critical | Triaged |
| Water leak above library reading area | Plumbing | 92 · Critical | In Progress |
| Lift doors stalling between floors | Accessibility | 81 · High | Reported |
| Broken pathway light beside hostel gate | Lighting | 67 · High | Triaged |
| Air conditioner rattling in seminar hall | HVAC | 43 · Medium | Resolved |

New Request — Title: Loose handrail on east stairwell · Location: Admin Building, East Stairwell · Category: Structural · Severity: 4 of 5 · Safety impact: 2 of 3 · Description: Handrail moves several centimetres when used.

Request Detail — request:
| Field | Value | Score contribution | State |
|-------|-------|--------------------|-------|
| Severity | 5 of 5 | 50 points | Confirmed |
| Safety impact | 3 of 3 | 45 points | Immediate hazard |
| Age | 13 days | 13 points | Open |
| Total priority | 108 of 125 | Critical band | Triaged |

Request Detail — workflow event:
| Time | Change | Note | State |
|------|--------|------|-------|
| 05 Dec 2026 · 09:14 | Request reported | Logged by facilities desk | Reported |
| 05 Dec 2026 · 09:32 | Safety impact confirmed | Keep sink area closed | Triaged |
| 06 Dec 2026 · 08:00 | Assignment pending | Electrical team queue | No assignee |

---

## 7. Project Structure

```text
campusfix/
├── .azure/
│   └── project-plan.md
├── .env.example
├── .gitignore
├── docker-compose.yml
├── package.json
├── README.md
├── docs/
│   ├── architecture.md
│   ├── project-report.md
│   └── deployment-guide.md
├── services/
│   ├── campusfix-api/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── src/
│   │   │   ├── app.ts
│   │   │   ├── server.ts
│   │   │   ├── config/
│   │   │   ├── errors/
│   │   │   ├── middleware/
│   │   │   ├── requests/
│   │   │   │   ├── request.routes.ts
│   │   │   │   ├── request.service.ts
│   │   │   │   ├── request.repository.ts
│   │   │   │   └── priority-score.ts
│   │   │   ├── dashboard/
│   │   │   └── health/
│   │   ├── migrations/
│   │   │   └── 001_create_maintenance_requests.sql
│   │   └── tests/
│   │       ├── priority-score.test.ts
│   │       ├── request-api.test.ts
│   │       └── health.test.ts
│   ├── campusfix-web/
│   │   ├── package.json
│   │   ├── vite.config.ts
│   │   └── src/
│   │       ├── api/
│   │       ├── components/
│   │       ├── pages/
│   │       ├── hooks/
│   │       └── tests/
│   └── shared/
│       ├── package.json
│       ├── types/
│       │   ├── entities.ts
│       │   └── api.ts
│       └── schemas/
│           └── validation.ts
└── tests/
    └── smoke/
```

The initial migration creates the request table, constrained workflow values, indexes for filtering and priority inputs, and timestamps; it contains no seed data. `docs/architecture.md` records boundaries and data flow, `docs/project-report.md` summarizes implementation and test evidence, and `docs/deployment-guide.md` covers local Docker operation plus production deployment considerations.

---

## 8. Route Definitions

| # | Method | Path | Description | Request Body | Response Body | Status Codes |
|---|--------|------|-------------|-------------|--------------|-------------|
| 1 | GET | `/api/health` | Report API and PostgreSQL readiness | — | `{ status, services: { database } }` | 200, 503 |
| 2 | GET | `/api/requests` | List requests with search, status, category, severity, priority, sort, and page controls | — | `{ items: MaintenanceRequestSummary[], page, pageSize, total }` | 200, 400, 500 |
| 3 | POST | `/api/requests` | Validate and create a maintenance request | `{ title, description, location, category, severity, safetyImpact }` | `{ item: MaintenanceRequest }` | 201, 422, 500 |
| 4 | GET | `/api/requests/:id` | Get one request with current priority breakdown and workflow history | — | `{ item: MaintenanceRequestDetail }` | 200, 404, 500 |
| 5 | PATCH | `/api/requests/:id` | Validate and update editable request details | `{ title?, description?, location?, category?, severity?, safetyImpact? }` | `{ item: MaintenanceRequest }` | 200, 404, 409, 422, 500 |
| 6 | PATCH | `/api/requests/:id/status` | Apply an allowed workflow transition | `{ status, note? }` | `{ item: MaintenanceRequestDetail }` | 200, 404, 409, 422, 500 |
| 7 | GET | `/api/dashboard` | Return workload metrics and highest-priority open requests | — | `{ metrics, priorityQueue }` | 200, 500 |

All list responses use stable ordering and bounded pagination. Priority values are recalculated deterministically from stored severity, safety impact, and age so API, dashboard, and UI remain consistent.

---

## 9. Next Steps

1. Run **azure-project-scaffold** to execute this plan
2. Run **azure-project-integrate** to wire the frontend to live data, smoke-test the backend, and create the migrations
3. Run **azure-debug-plan** → **azure-debug-generate** for Docker emulators and VS Code debugging
4. Run the **azure-deploy** agent when ready; it uses **azure-app-onboard** for architecture, cost estimation, IaC generation, provisioning, and health verification
