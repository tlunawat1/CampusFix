# Project Interview and Viva Guide

## 30-second introduction

"CampusFix is a full-stack campus maintenance system. It records infrastructure
issues, calculates an explainable priority score using severity, safety impact,
and request age, and enforces a workflow from Reported to Closed. React provides
the user interface, Express provides a REST API, and PostgreSQL stores requests
and workflow history."

## Recommended demonstration

1. Show dashboard metrics.
2. Show request search and filters.
3. Create `Exposed wire near laboratory sink` with severity 5 and safety
   impact 3.
4. Explain its initial score: `50 + 45 + 0 = 95`, which is Critical.
5. Move it from `Reported` to `Triaged` with a note.
6. Show the history event.
7. Explain that an invalid skipped status is rejected.
8. Return to the updated dashboard.

## Interview questions and suggested answers

### 1. What problem does CampusFix solve?

It replaces informal maintenance reporting with a trackable system and provides
a consistent way to prioritize requests using risk and age.

### 2. Why is the project simple but effective?

It solves one clear problem end to end using a real database, API, business
rules, transactions, validation, tests, and a usable interface without adding
unrelated features.

### 3. Why use a deterministic priority score?

It is explainable, reproducible, testable, and does not require historical
training data. Staff can understand exactly why one request is ranked higher.

### 4. Why cap age at 30?

The cap lets old requests gain urgency without allowing a very old low-risk
request to dominate every critical safety problem.

### 5. Describe the architecture.

The React SPA calls Express routes. Zod validates input, the service enforces
workflow rules, the repository executes parameterized SQL, and PostgreSQL
stores requests and event history.

### 6. Why separate routes, services, and repositories?

Routes handle HTTP, services handle business rules, and repositories handle
storage. This reduces coupling and makes isolated testing easier.

### 7. Why TypeScript?

It provides compile-time checks and shared frontend/backend contracts while
allowing the whole stack to use one language.

### 8. Why is Zod still required?

TypeScript types disappear at runtime. Zod validates actual data received from
external clients.

### 9. Why PostgreSQL instead of MongoDB?

The project has structured data, constraints, a one-to-many relationship,
transactions, and SQL aggregations. A relational database fits these needs.

### 10. Why store workflow events separately?

The request table stores the current state, while the event table preserves a
complete one-to-many history for traceability.

### 11. Why use a transaction for status updates?

Updating current status and inserting history must succeed together. A
transaction provides atomicity: both commit or both roll back.

### 12. Why validate in both Zod and PostgreSQL?

Zod gives user-friendly API validation. Database constraints protect data even
if a future write bypasses the API.

### 13. How is SQL injection prevented?

User values use PostgreSQL placeholders. Sorting uses fixed server expressions,
not raw values supplied by the user.

### 14. Why use `PATCH`?

The API updates selected fields rather than replacing an entire resource, so
partial-update semantics are correct.

### 15. Why return `409` for an invalid workflow change?

The request format may be valid, but the desired status conflicts with the
resource's current state.

### 16. Why calculate age instead of storing it?

Age changes over time. Calculating it from `created_at` keeps it current without
daily database updates.

### 17. Why use indexes?

They speed up common filters, priority access, sorting, and history retrieval.
Their tradeoff is extra storage and slower writes.

### 18. How is the API tested without a real database every time?

The repository is an interface. Focused API tests inject a fake repository with
controlled responses, making tests fast and deterministic.

### 19. What additional tests would you add?

Temporary-PostgreSQL integration tests, every workflow transition, filtering
edge cases, transaction rollback, browser end-to-end tests, accessibility
checks, and performance tests.

### 20. Is it production-ready?

It is a complete academic prototype. Public production use still requires
authentication, authorization, rate limiting, secure headers, audit logs,
monitoring, secrets management, backups, and broader tests.

### 21. How would you add authentication?

Use a trusted identity provider, validate tokens in API middleware, define roles
such as reporter, technician, and administrator, and enforce authorization in
the backend.

### 22. How would it scale?

Run stateless API instances behind a load balancer, tune PostgreSQL with
connection pooling and query analysis, host static files through a CDN, and
only add caching or queues for measured bottlenecks.

### 23. Why not use machine learning?

There is no reliable labeled dataset. A rule is safer and easier to validate.
After collecting quality historical data, a model could be evaluated against
the rule rather than assumed to be better.

### 24. What was the most important design decision?

Keeping priority scoring explainable and separating workflow rules from data
access. These choices make the system easier to test and change safely.

### 25. What would you improve first?

Authentication and role-based authorization, followed by database integration
tests and technician assignment with notifications.

## Honest limitation answers

Do not claim unimplemented features. Explain that authentication was excluded
to focus on the core workflow, and that production security is a planned next
step. State that the score weights should be validated with facilities experts
before real campus use.

## Presentation outline

1. Problem statement
2. Objectives and scope
3. Features
4. Technology choices
5. Architecture
6. Database and API
7. Priority algorithm and workflow
8. Live demonstration
9. Testing
10. Limitations and future enhancements
