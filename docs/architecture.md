# Architecture

CampusFix is split into three npm workspaces:

- `services/campusfix-web`: React SPA and a single API-client seam.
- `services/campusfix-api`: Express HTTP API, workflow service, and PostgreSQL repository.
- `services/shared`: Zod request schemas and transport/entity types shared by both applications.

The API validates at the transport boundary, enforces forward-only workflow transitions in the service layer, and keeps SQL in the repository. Priority is calculated from stored inputs on reads so age remains current. PostgreSQL stores requests and an append-only workflow event history.

The preview UI imports `api` from `src/api/index.ts`. Integration changes that one export from the mock client to the live client without rewriting page call sites.
