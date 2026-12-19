import { EventEmitter } from "node:events";
import request from "supertest";
import { describe, expect, it, vi } from "vitest";
import { createApp } from "../src/app.js";

describe("GET /api/health", () => {
  it("reports database readiness", async () => {
    const pool = Object.assign(new EventEmitter(), { query: vi.fn().mockResolvedValue({ rows: [{}] }) });
    const repository = {} as never;
    const response = await request(createApp(pool as never, repository)).get("/api/health");
    expect(response.status).toBe(200);
    expect(response.body.status).toBe("ok");
  });
});
