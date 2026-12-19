import { Router } from "express";
import {
  createRequestSchema,
  requestListQuerySchema,
  updateRequestSchema,
  updateStatusSchema,
} from "@campusfix/shared";
import type { RequestService } from "./request.service.js";

export function createRequestRouter(service: RequestService) {
  const router = Router();

  router.get("/", async (request, response, next) => {
    try {
      const query = requestListQuerySchema.parse(request.query);
      const result = await service.list(query);
      response.json({ ...result, page: query.page, pageSize: query.pageSize });
    } catch (error) {
      next(error);
    }
  });

  router.post("/", async (request, response, next) => {
    try {
      response.status(201).json({ item: await service.create(createRequestSchema.parse(request.body)) });
    } catch (error) {
      next(error);
    }
  });

  router.get("/:id", async (request, response, next) => {
    try {
      response.json({ item: await service.get(request.params.id) });
    } catch (error) {
      next(error);
    }
  });

  router.patch("/:id", async (request, response, next) => {
    try {
      response.json({ item: await service.update(request.params.id, updateRequestSchema.parse(request.body)) });
    } catch (error) {
      next(error);
    }
  });

  router.patch("/:id/status", async (request, response, next) => {
    try {
      response.json({ item: await service.transition(request.params.id, updateStatusSchema.parse(request.body)) });
    } catch (error) {
      next(error);
    }
  });

  return router;
}
