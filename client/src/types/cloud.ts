export type CloudProvider = "AWS" | "Azure" | "Google Cloud";
export type ResourceType =
  | "Virtual Machine"
  | "Database"
  | "Storage"
  | "Kubernetes Cluster"
  | "Load Balancer"
  | "Container"
  | "Serverless Function";
export type ResourceStatus = "Active" | "Idle" | "Stopped";

export interface ResourceHistoryPoint {
  date: string;
  cpuUsage?: number;
  memoryUsage?: number;
  month?: string;
  amount?: number;
}

export interface CloudResource {
  _id: string;
  resourceName: string;
  provider: CloudProvider;
  type: ResourceType;
  region: string;
  monthlyCost: number;
  cpuUsage: number;
  memoryUsage: number;
  status: ResourceStatus;
  lastActive: string;
  createdAt: string;
  costHistory: { month: string; amount: number }[];
  usageHistory: { date: string; cpuUsage: number; memoryUsage: number }[];
  activity: { description: string; occurredAt: string }[];
}

export interface ResourceInput {
  resourceName: string;
  provider: CloudProvider;
  type: ResourceType;
  region: string;
  monthlyCost: number;
  cpuUsage: number;
  memoryUsage: number;
  lastActive: string;
}

export interface ResourcePage {
  data: CloudResource[];
  pagination: { page: number; limit: number; total: number; pages: number };
}

export interface Budget {
  _id: string;
  month: string;
  budgetLimit: number;
  currentSpend: number;
  remainingBudget: number;
  percentUsed: number;
}

export interface CloudAlert {
  _id: string;
  title: string;
  severity: "Critical" | "Warning" | "Information";
  message: string;
  resolved: boolean;
  createdAt: string;
  resourceId?: { _id: string; resourceName: string } | null;
}

export interface CloudRecommendation {
  _id: string;
  title: string;
  recommendation: string;
  estimatedSavings: number;
  priority: "High" | "Medium" | "Low";
  status: "Open" | "In Progress" | "Dismissed" | "Applied";
  resourceId: { _id: string; resourceName: string } | null;
}

export interface DashboardData {
  summary: {
    totalResources: number;
    activeResources: number;
    idleResources: number;
    monthlyEstimatedCost: number;
    budgetUsagePercent: number;
    potentialSavings: number;
  };
  budget: Budget | null;
  charts: {
    monthlyTrend: { month: string; amount: number }[];
    costByProvider: { name: string; amount: number }[];
    resourceTypeDistribution: { name: string; count: number }[];
    resourceStatusDistribution: { name: string; count: number }[];
  };
  recentAlerts: CloudAlert[];
  recentActivity: { resourceName: string; description: string; occurredAt: string }[];
  recommendations: CloudRecommendation[];
}
