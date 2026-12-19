import type {
  CreateRequestInput,
  DashboardResponse,
  MaintenanceRequest,
  MaintenanceRequestDetail,
  RequestFilters,
  RequestListResponse,
  RequestStatus,
} from "@campusfix/shared";

export interface CampusFixClient {
  getDashboard(): Promise<DashboardResponse>;
  listRequests(filters?: RequestFilters): Promise<RequestListResponse>;
  getRequest(id: string): Promise<MaintenanceRequestDetail>;
  createRequest(input: CreateRequestInput): Promise<MaintenanceRequest>;
  updateStatus(id: string, status: RequestStatus, note?: string): Promise<MaintenanceRequestDetail>;
}
