import type {
  MaintenanceRequest,
  MaintenanceRequestDetail,
  MaintenanceRequestSummary,
  RequestStatus,
} from "./entities.js";

export interface ApiError {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export interface RequestListResponse {
  items: MaintenanceRequestSummary[];
  page: number;
  pageSize: number;
  total: number;
}

export interface DashboardResponse {
  metrics: {
    openRequests: number;
    criticalPriority: number;
    inProgress: number;
    averageResolutionDays: number;
  };
  priorityQueue: MaintenanceRequestSummary[];
}

export interface RequestResponse {
  item: MaintenanceRequest;
}

export interface RequestDetailResponse {
  item: MaintenanceRequestDetail;
}

export interface HealthResponse {
  status: "ok" | "degraded";
  services: { database: "up" | "down" };
}

export interface RequestFilters {
  search?: string;
  status?: RequestStatus;
  category?: string;
  severity?: number;
  priority?: string;
  sort?: "priority" | "newest" | "oldest";
  page?: number;
  pageSize?: number;
}
