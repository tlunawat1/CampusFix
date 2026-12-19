import type {
  MaintenanceRequest,
  MaintenanceRequestDetail,
  MaintenanceRequestSummary,
  RequestFilters,
  RequestStatus,
} from "@campusfix/shared";
import type { CreateRequestInput, UpdateRequestInput } from "@campusfix/shared";
import type { Pool } from "pg";
import { calculatePriority } from "./priority-score.js";

export interface RequestRepository {
  list(filters: RequestFilters): Promise<{ items: MaintenanceRequestSummary[]; total: number }>;
  findById(id: string): Promise<MaintenanceRequestDetail | null>;
  create(input: CreateRequestInput): Promise<MaintenanceRequest>;
  update(id: string, input: UpdateRequestInput): Promise<MaintenanceRequest | null>;
  updateStatus(id: string, status: RequestStatus, note?: string): Promise<MaintenanceRequestDetail | null>;
  dashboard(): Promise<{
    metrics: { openRequests: number; criticalPriority: number; inProgress: number; averageResolutionDays: number };
    priorityQueue: MaintenanceRequestSummary[];
  }>;
}

type RequestRow = {
  id: string;
  title: string;
  description: string;
  location: string;
  category: string;
  severity: number;
  safety_impact: number;
  status: RequestStatus;
  created_at: Date;
  updated_at: Date;
  resolved_at: Date | null;
  closed_at: Date | null;
};

function mapRequest(row: RequestRow): MaintenanceRequest {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    location: row.location,
    category: row.category,
    severity: row.severity,
    safetyImpact: row.safety_impact,
    status: row.status,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
    resolvedAt: row.resolved_at?.toISOString() ?? null,
    closedAt: row.closed_at?.toISOString() ?? null,
    priority: calculatePriority(row.severity, row.safety_impact, row.created_at),
  };
}

export class PostgresRequestRepository implements RequestRepository {
  constructor(private readonly pool: Pool) {}

  async list(filters: RequestFilters) {
    const values: unknown[] = [];
    const where: string[] = [];
    const add = (value: unknown) => {
      values.push(value);
      return `$${values.length}`;
    };

    if (filters.search) {
      const token = add(`%${filters.search}%`);
      where.push(`(title ILIKE ${token} OR description ILIKE ${token} OR location ILIKE ${token})`);
    }
    if (filters.status) where.push(`status = ${add(filters.status)}`);
    if (filters.category) where.push(`category = ${add(filters.category)}`);
    if (filters.severity !== undefined) where.push(`severity = ${add(filters.severity)}`);

    const prioritySql =
      "(severity * 10 + safety_impact * 15 + LEAST(FLOOR(EXTRACT(EPOCH FROM (NOW() - created_at)) / 86400), 30))";
    if (filters.priority) {
      const ranges = {
        Critical: `${prioritySql} >= 85`,
        High: `${prioritySql} BETWEEN 60 AND 84`,
        Medium: `${prioritySql} BETWEEN 35 AND 59`,
        Low: `${prioritySql} < 35`,
      };
      where.push(ranges[filters.priority as keyof typeof ranges]);
    }

    const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";
    const sort =
      filters.sort === "oldest"
        ? "created_at ASC, id ASC"
        : filters.sort === "newest"
          ? "created_at DESC, id ASC"
          : `${prioritySql} DESC, created_at ASC, id ASC`;
    const page = filters.page ?? 1;
    const pageSize = filters.pageSize ?? 20;
    const countResult = await this.pool.query<{ count: string }>(
      `SELECT COUNT(*) AS count FROM maintenance_requests ${clause}`,
      values,
    );
    const limit = add(pageSize);
    const offset = add((page - 1) * pageSize);
    const result = await this.pool.query<RequestRow>(
      `SELECT * FROM maintenance_requests ${clause} ORDER BY ${sort} LIMIT ${limit} OFFSET ${offset}`,
      values,
    );
    return { items: result.rows.map(mapRequest), total: Number(countResult.rows[0]?.count ?? 0) };
  }

  async findById(id: string): Promise<MaintenanceRequestDetail | null> {
    const result = await this.pool.query<RequestRow>("SELECT * FROM maintenance_requests WHERE id = $1", [id]);
    const row = result.rows[0];
    if (!row) return null;
    const history = await this.pool.query<{
      id: string; status: RequestStatus; note: string | null; created_at: Date;
    }>("SELECT id, status, note, created_at FROM request_workflow_events WHERE request_id = $1 ORDER BY created_at ASC", [id]);
    return {
      ...mapRequest(row),
      history: history.rows.map((event) => ({
        id: event.id,
        status: event.status,
        note: event.note,
        createdAt: event.created_at.toISOString(),
      })),
    };
  }

  async create(input: CreateRequestInput): Promise<MaintenanceRequest> {
    const result = await this.pool.query<RequestRow>(
      `INSERT INTO maintenance_requests
       (title, description, location, category, severity, safety_impact)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [input.title, input.description, input.location, input.category, input.severity, input.safetyImpact],
    );
    const item = mapRequest(result.rows[0]);
    await this.pool.query(
      "INSERT INTO request_workflow_events (request_id, status, note) VALUES ($1, 'Reported', $2)",
      [item.id, "Request reported"],
    );
    return item;
  }

  async update(id: string, input: UpdateRequestInput): Promise<MaintenanceRequest | null> {
    const entries = Object.entries(input);
    const columns: Record<string, string> = { safetyImpact: "safety_impact" };
    const sets = entries.map(([key], index) => `${columns[key] ?? key} = $${index + 2}`);
    const result = await this.pool.query<RequestRow>(
      `UPDATE maintenance_requests SET ${sets.join(", ")}, updated_at = NOW() WHERE id = $1 RETURNING *`,
      [id, ...entries.map(([, value]) => value)],
    );
    return result.rows[0] ? mapRequest(result.rows[0]) : null;
  }

  async updateStatus(id: string, status: RequestStatus, note?: string) {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      const result = await client.query<RequestRow>(
        `UPDATE maintenance_requests SET status = $2, updated_at = NOW(),
         resolved_at = CASE WHEN $2 = 'Resolved' THEN NOW() ELSE resolved_at END,
         closed_at = CASE WHEN $2 = 'Closed' THEN NOW() ELSE closed_at END
         WHERE id = $1 RETURNING *`,
        [id, status],
      );
      if (!result.rows[0]) {
        await client.query("ROLLBACK");
        return null;
      }
      await client.query(
        "INSERT INTO request_workflow_events (request_id, status, note) VALUES ($1, $2, $3)",
        [id, status, note ?? null],
      );
      await client.query("COMMIT");
      return this.findById(id);
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  async dashboard() {
    const list = await this.list({ sort: "priority", page: 1, pageSize: 5 });
    const open = await this.pool.query<{ open: string; in_progress: string; critical: string }>(
      `SELECT COUNT(*) FILTER (WHERE status NOT IN ('Resolved', 'Closed')) AS open,
       COUNT(*) FILTER (WHERE status = 'In Progress') AS in_progress,
       COUNT(*) FILTER (
         WHERE status NOT IN ('Resolved', 'Closed')
         AND severity * 10 + safety_impact * 15
           + LEAST(FLOOR(EXTRACT(EPOCH FROM (NOW() - created_at)) / 86400), 30) >= 85
       ) AS critical
       FROM maintenance_requests`,
    );
    const resolved = await this.pool.query<{ average: number | null }>(
      "SELECT AVG(EXTRACT(EPOCH FROM (resolved_at - created_at)) / 86400) AS average FROM maintenance_requests WHERE resolved_at IS NOT NULL AND resolved_at >= NOW() - INTERVAL '30 days'",
    );
    return {
      metrics: {
        openRequests: Number(open.rows[0]?.open ?? 0),
        criticalPriority: Number(open.rows[0]?.critical ?? 0),
        inProgress: Number(open.rows[0]?.in_progress ?? 0),
        averageResolutionDays: Number(Number(resolved.rows[0]?.average ?? 0).toFixed(1)),
      },
      priorityQueue: list.items.filter((item) => !["Resolved", "Closed"].includes(item.status)),
    };
  }
}
