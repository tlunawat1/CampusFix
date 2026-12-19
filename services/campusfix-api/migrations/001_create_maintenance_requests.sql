CREATE TABLE maintenance_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL CHECK (char_length(title) BETWEEN 3 AND 160),
  description TEXT NOT NULL CHECK (char_length(description) BETWEEN 10 AND 4000),
  location TEXT NOT NULL CHECK (char_length(location) BETWEEN 2 AND 200),
  category TEXT NOT NULL CHECK (char_length(category) BETWEEN 2 AND 80),
  severity SMALLINT NOT NULL CHECK (severity BETWEEN 0 AND 5),
  safety_impact SMALLINT NOT NULL CHECK (safety_impact BETWEEN 0 AND 3),
  status TEXT NOT NULL DEFAULT 'Reported'
    CHECK (status IN ('Reported', 'Triaged', 'In Progress', 'Resolved', 'Closed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at TIMESTAMPTZ,
  closed_at TIMESTAMPTZ,
  CHECK (updated_at >= created_at),
  CHECK (resolved_at IS NULL OR resolved_at >= created_at),
  CHECK (closed_at IS NULL OR closed_at >= created_at)
);

CREATE INDEX maintenance_requests_status_idx
  ON maintenance_requests (status);
CREATE INDEX maintenance_requests_category_idx
  ON maintenance_requests (category);
CREATE INDEX maintenance_requests_severity_idx
  ON maintenance_requests (severity);
CREATE INDEX maintenance_requests_created_at_idx
  ON maintenance_requests (created_at);
CREATE INDEX maintenance_requests_priority_inputs_idx
  ON maintenance_requests (severity DESC, safety_impact DESC, created_at ASC);

CREATE TABLE request_workflow_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id UUID NOT NULL
    REFERENCES maintenance_requests (id) ON DELETE CASCADE,
  status TEXT NOT NULL
    CHECK (status IN ('Reported', 'Triaged', 'In Progress', 'Resolved', 'Closed')),
  note TEXT CHECK (note IS NULL OR char_length(note) <= 1000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX request_workflow_events_request_time_idx
  ON request_workflow_events (request_id, created_at, id);
