# Project Overview

## Title

**CampusFix: Campus Maintenance Request and Prioritization System**

## Problem statement

Campus issues such as water leaks, exposed wires, broken lights, damaged
handrails, and lift failures are often reported through calls, chats, or paper
registers. Requests can be lost, progress is difficult to track, and teams may
process work in arrival order even when a newer issue is more dangerous.

## Proposed solution

CampusFix provides one web application for reporting, prioritizing, tracking,
and resolving campus maintenance requests.

Users can:

- Create a request with location, category, severity, and safety impact.
- Search, filter, sort, and page through requests.
- See a clear priority score and its calculation.
- Move requests through a controlled workflow.
- View status history and dashboard metrics.

## Main objectives

- Centralize maintenance reports.
- Prioritize safety-related issues consistently.
- Make prioritization understandable and reproducible.
- Prevent invalid status changes.
- Preserve request history.
- Provide useful workload and resolution metrics.
- Keep the system easy to run and explain.

## Priority model

```text
priority = severity x 10 + safety impact x 15 + min(age in days, 30)
```

| Score | Priority |
|---|---|
| 85 or above | Critical |
| 60-84 | High |
| 35-59 | Medium |
| Below 35 | Low |

Safety has a larger weight, while older requests gradually gain importance. Age
is capped so a very old low-risk request cannot dominate every safety issue.

## Workflow

```text
Reported -> Triaged -> In Progress -> Resolved -> Closed
```

The backend rejects skipped or reversed transitions.

## Main modules

### Dashboard

- Open requests
- Critical requests
- Requests in progress
- Average resolution time
- Highest-priority open requests

### Request management

- Create and view requests
- Edit request details
- Search title, description, and location
- Filter by status, category, severity, and priority
- Sort by priority, newest, or oldest
- View workflow history

## Scope

### Included

- Responsive React application
- REST API
- PostgreSQL database and migrations
- Priority calculation
- Status workflow and event history
- Dashboard metrics
- Input validation and automated tests
- Docker-based local database

### Not included

- Authentication and role-based access
- File uploads
- Technician assignment
- Notifications
- Mobile application
- Machine-learning prioritization

These are intentionally excluded so one student can deliver a focused,
testable, end-to-end project.

## Benefits

- High-risk issues are easier to identify.
- Requests are less likely to be lost.
- Maintenance progress becomes visible.
- Priority decisions are consistent and explainable.
- Resolution performance can be measured.

## Limitations and future work

The current version is an academic prototype. Before public production use, it
needs authentication, authorization, secure headers, rate limiting, monitoring,
backup verification, and broader integration/end-to-end testing.

Future enhancements could include technician assignment, photos, notifications,
location hierarchy, service-level targets, CSV/PDF reports, mobile support, and
historical trend analysis.
