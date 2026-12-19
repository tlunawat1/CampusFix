import { EventEmitter } from "node:events";
import request from "supertest";
import { describe, expect, it, vi } from "vitest";
import { createApp } from "../src/app.js";
import type { RequestRepository } from "../src/requests/request.repository.js";

const item = {
  id: "8ea4a3e4-8ec6-43f5-b9e6-740cc9f2dd67",
  title: "Loose handrail on east stairwell",
  description: "Handrail moves several centimetres when used.",
  location: "Admin Building, East Stairwell",
  category: "Structural",
  severity: 4,
  safetyImpact: 2,
  status: "Reported" as const,
  createdAt: "2026-12-18T10:00:00.000Z",
  updatedAt: "2026-12-18T10:00:00.000Z",
  resolvedAt: null,
  closedAt: null,
  priority: { severity: 40, safetyImpact: 30, age: 0, total: 70, band: "High" as const },
};

function fakeRepository(): RequestRepository {
  return {
    list: vi.fn().mockResolvedValue({ items: [item], total: 1 }),
    findById: vi.fn().mockResolvedValue({ ...item, history: [] }),
    create: vi.fn().mockResolvedValue(item),
    update: vi.fn().mockResolvedValue(item),
    updateStatus: vi.fn().mockResolvedValue({ ...item, history: [] }),
    dashboard: vi.fn().mockResolvedValue({
      metrics: { openRequests: 1, criticalPriority: 0, inProgress: 0, averageResolutionDays: 0 },
      priorityQueue: [item],
    }),
  };
}

describe("request API", () => {
  const pool = Object.assign(new EventEmitter(), { query: vi.fn().mockResolvedValue({ rows: [{}] }) });

  it("returns a bounded request list", async () => {
    const response = await request(createApp(pool as never, fakeRepository())).get("/api/requests?page=1&pageSize=20");
    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ total: 1, page: 1, pageSize: 20 });
  });

  it("rejects an invalid create payload", async () => {
    const response = await request(createApp(pool as never, fakeRepository()))
      .post("/api/requests")
      .send({ title: "x" });
    expect(response.status).toBe(422);
    expect(response.body.error.code).toBe("VALIDATION_ERROR");
  });
});
