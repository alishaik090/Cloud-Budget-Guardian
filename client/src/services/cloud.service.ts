import { api } from "./api";
import type {
  Budget,
  CloudAlert,
  CloudRecommendation,
  CloudResource,
  DashboardData,
  ResourceInput,
  ResourcePage,
} from "../types/cloud";

type DataResponse<T> = { data: T };

export interface ResourceQuery {
  page: number;
  limit: number;
  search?: string;
  provider?: string;
  type?: string;
  status?: string;
  sortBy?: string;
  order?: "asc" | "desc";
}

export interface BudgetInput {
  month: string;
  budgetLimit: number;
}

export const cloudService = {
  async getDashboard(): Promise<DashboardData> {
    const response = await api.get<DataResponse<DashboardData>>("/dashboard");
    return response.data.data;
  },
  async getResources(query: ResourceQuery): Promise<ResourcePage> {
    const response = await api.get<ResourcePage>("/resources", { params: query });
    return response.data;
  },
  async getResource(id: string): Promise<CloudResource> {
    const response = await api.get<DataResponse<CloudResource>>(`/resources/${id}`);
    return response.data.data;
  },
  async createResource(input: ResourceInput): Promise<CloudResource> {
    const response = await api.post<DataResponse<CloudResource>>("/resources", input);
    return response.data.data;
  },
  async updateResource(id: string, input: Partial<ResourceInput>): Promise<CloudResource> {
    const response = await api.put<DataResponse<CloudResource>>(`/resources/${id}`, input);
    return response.data.data;
  },
  async deleteResource(id: string): Promise<void> {
    await api.delete(`/resources/${id}`);
  },
  async getBudgets(): Promise<Budget[]> {
    const response = await api.get<DataResponse<Budget[]>>("/budgets");
    return response.data.data;
  },
  async createBudget(input: BudgetInput): Promise<Budget> {
    const response = await api.post<DataResponse<Budget>>("/budgets", input);
    return response.data.data;
  },
  async updateBudget(id: string, input: Partial<BudgetInput>): Promise<Budget> {
    const response = await api.put<DataResponse<Budget>>(`/budgets/${id}`, input);
    return response.data.data;
  },
  async deleteBudget(id: string): Promise<void> {
    await api.delete(`/budgets/${id}`);
  },
  async getAlerts(resolved?: boolean): Promise<CloudAlert[]> {
    const response = await api.get<DataResponse<CloudAlert[]>>("/alerts", {
      params: resolved === undefined ? undefined : { resolved },
    });
    return response.data.data;
  },
  async resolveAlert(id: string, resolved: boolean): Promise<CloudAlert> {
    const response = await api.patch<DataResponse<CloudAlert>>(`/alerts/${id}`, { resolved });
    return response.data.data;
  },
  async getRecommendations(): Promise<CloudRecommendation[]> {
    const response = await api.get<DataResponse<CloudRecommendation[]>>("/recommendations");
    return response.data.data;
  },
};
