import type { RequestStatus } from "@campusfix/shared";
import type { CreateRequestInput, UpdateRequestInput, UpdateStatusInput } from "@campusfix/shared";
import { AppError } from "../errors/app-error.js";
import type { RequestRepository } from "./request.repository.js";

const nextStatus: Partial<Record<RequestStatus, RequestStatus>> = {
  Reported: "Triaged",
  Triaged: "In Progress",
  "In Progress": "Resolved",
  Resolved: "Closed",
};

export class RequestService {
  constructor(private readonly repository: RequestRepository) {}

  list(filters: Parameters<RequestRepository["list"]>[0]) {
    return this.repository.list(filters);
  }

  async get(id: string) {
    const item = await this.repository.findById(id);
    if (!item) throw new AppError(404, "REQUEST_NOT_FOUND", "Maintenance request not found");
    return item;
  }

  create(input: CreateRequestInput) {
    return this.repository.create(input);
  }

  async update(id: string, input: UpdateRequestInput) {
    const item = await this.repository.update(id, input);
    if (!item) throw new AppError(404, "REQUEST_NOT_FOUND", "Maintenance request not found");
    return item;
  }

  async transition(id: string, input: UpdateStatusInput) {
    const current = await this.get(id);
    if (nextStatus[current.status] !== input.status) {
      throw new AppError(409, "INVALID_STATUS_TRANSITION", `Cannot move from ${current.status} to ${input.status}`);
    }
    const item = await this.repository.updateStatus(id, input.status, input.note);
    if (!item) throw new AppError(404, "REQUEST_NOT_FOUND", "Maintenance request not found");
    return item;
  }

  dashboard() {
    return this.repository.dashboard();
  }
}
