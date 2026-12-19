import cors from "cors";
import express from "express";
import type { Pool } from "pg";
import { env } from "./config/env.js";
import { errorHandler } from "./middleware/error-handler.js";
import { PostgresRequestRepository, type RequestRepository } from "./requests/request.repository.js";
import { RequestService } from "./requests/request.service.js";
import { createRequestRouter } from "./requests/request.routes.js";

export function createApp(pool: Pool, repository: RequestRepository = new PostgresRequestRepository(pool)) {
  const app = express();
  const service = new RequestService(repository);

  app.use(cors({ origin: env.WEB_ORIGIN }));
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", async (_request, response) => {
    try {
      await pool.query("SELECT 1");
      response.json({ status: "ok", services: { database: "up" } });
    } catch {
      response.status(503).json({ status: "degraded", services: { database: "down" } });
    }
  });
  app.get("/api/dashboard", async (_request, response, next) => {
    try {
      response.json(await service.dashboard());
    } catch (error) {
      next(error);
    }
  });
  app.use("/api/requests", createRequestRouter(service));
  app.use(errorHandler);

  return app;
}
