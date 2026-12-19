import { z } from "zod";
import { requestStatuses } from "../types/entities.js";

export const createRequestSchema = z.object({
  title: z.string().trim().min(5).max(160),
  description: z.string().trim().min(10).max(4000),
  location: z.string().trim().min(3).max(200),
  category: z.string().trim().min(2).max(80),
  severity: z.coerce.number().int().min(0).max(5),
  safetyImpact: z.coerce.number().int().min(0).max(3),
});

export const updateRequestSchema = createRequestSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  "At least one field is required",
);

export const updateStatusSchema = z.object({
  status: z.enum(requestStatuses),
  note: z.string().trim().max(1000).optional(),
});

export const requestListQuerySchema = z.object({
  search: z.string().trim().max(200).optional(),
  status: z.enum(requestStatuses).optional(),
  category: z.string().trim().max(80).optional(),
  severity: z.coerce.number().int().min(0).max(5).optional(),
  priority: z.enum(["Critical", "High", "Medium", "Low"]).optional(),
  sort: z.enum(["priority", "newest", "oldest"]).default("priority"),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export type CreateRequestInput = z.infer<typeof createRequestSchema>;
export type UpdateRequestInput = z.infer<typeof updateRequestSchema>;
export type UpdateStatusInput = z.infer<typeof updateStatusSchema>;
