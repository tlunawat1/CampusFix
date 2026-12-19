import type { CreateRequestInput, RequestFilters, RequestStatus } from "@campusfix/shared";
import type { CampusFixClient } from "./types";

const baseUrl = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  const body = await response.json();
  if (!response.ok) throw new Error(body.error?.message ?? "Request failed");
  return body;
}

export const liveClient: CampusFixClient = {
  getDashboard: () => request("/api/dashboard"),
  async listRequests(filters?: RequestFilters) {
    const query = new URLSearchParams();
    Object.entries(filters ?? {}).forEach(([key, value]) => {
      if (value !== undefined) query.set(key, String(value));
    });
    return request(`/api/requests?${query}`);
  },
  async getRequest(id: string) {
    const response = await request<{ item: Awaited<ReturnType<CampusFixClient["getRequest"]>> }>(`/api/requests/${id}`);
    return response.item;
  },
  async createRequest(input: CreateRequestInput) {
    const response = await request<{ item: Awaited<ReturnType<CampusFixClient["createRequest"]>> }>("/api/requests", {
      method: "POST",
      body: JSON.stringify(input),
    });
    return response.item;
  },
  async updateStatus(id: string, status: RequestStatus, note?: string) {
    const response = await request<{ item: Awaited<ReturnType<CampusFixClient["updateStatus"]>> }>(
      `/api/requests/${id}/status`,
      { method: "PATCH", body: JSON.stringify({ status, note }) },
    );
    return response.item;
  },
};
