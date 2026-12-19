export const requestStatuses = [
  "Reported",
  "Triaged",
  "In Progress",
  "Resolved",
  "Closed",
] as const;

export type RequestStatus = (typeof requestStatuses)[number];
export type PriorityBand = "Critical" | "High" | "Medium" | "Low";

export interface PriorityBreakdown {
  severity: number;
  safetyImpact: number;
  age: number;
  total: number;
  band: PriorityBand;
}

export interface WorkflowEvent {
  id: string;
  status: RequestStatus;
  note: string | null;
  createdAt: string;
}

export interface MaintenanceRequest {
  id: string;
  title: string;
  description: string;
  location: string;
  category: string;
  severity: number;
  safetyImpact: number;
  status: RequestStatus;
  createdAt: string;
  updatedAt: string;
  resolvedAt: string | null;
  closedAt: string | null;
  priority: PriorityBreakdown;
}

export type MaintenanceRequestSummary = Pick<
  MaintenanceRequest,
  "id" | "title" | "location" | "category" | "severity" | "status" | "createdAt" | "priority"
>;

export interface MaintenanceRequestDetail extends MaintenanceRequest {
  history: WorkflowEvent[];
}
