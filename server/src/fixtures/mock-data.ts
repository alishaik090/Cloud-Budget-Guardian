import { Types } from "mongoose";

type MockResource = {
  resourceName: string;
  provider: "AWS" | "Azure" | "Google Cloud";
  type: "Virtual Machine" | "Database" | "Storage" | "Kubernetes Cluster" | "Load Balancer" | "Container" | "Serverless Function";
  region: string;
  monthlyCost: number;
  cpuUsage: number;
  memoryUsage: number;
  status: "Active" | "Idle" | "Stopped";
  lastActive: Date;
  createdBy: Types.ObjectId;
  costHistory: { month: string; amount: number }[];
  usageHistory: { date: Date; cpuUsage: number; memoryUsage: number }[];
  activity: { description: string; occurredAt: Date }[];
};

export function createMockData(ownerId: Types.ObjectId, asOf = new Date("2026-12-17T00:00:00.000Z")) {
  const daysAgo = (days: number) => new Date(asOf.getTime() - days * 24 * 60 * 60 * 1000);
  const monthAt = (offset: number) => new Date(Date.UTC(asOf.getUTCFullYear(), asOf.getUTCMonth() + offset, 1)).toISOString().slice(0, 7);
  const resources: MockResource[] = [
    {
      resourceName: "production-api-01",
      provider: "AWS",
      type: "Virtual Machine",
      region: "us-east-1",
      monthlyCost: 486.2,
      cpuUsage: 54,
      memoryUsage: 68,
      status: "Active",
      lastActive: daysAgo(0),
      createdBy: ownerId,
      costHistory: [{ month: monthAt(-2), amount: 451.8 }, { month: monthAt(-1), amount: 472.3 }, { month: monthAt(0), amount: 486.2 }],
      usageHistory: [{ date: daysAgo(7), cpuUsage: 51, memoryUsage: 64 }, { date: daysAgo(1), cpuUsage: 54, memoryUsage: 68 }],
      activity: [{ description: "Health check completed", occurredAt: daysAgo(0) }],
    },
    {
      resourceName: "analytics-db-primary",
      provider: "Azure",
      type: "Database",
      region: "eastus",
      monthlyCost: 724.5,
      cpuUsage: 38,
      memoryUsage: 72,
      status: "Active",
      lastActive: daysAgo(0),
      createdBy: ownerId,
      costHistory: [{ month: monthAt(-2), amount: 710 }, { month: monthAt(-1), amount: 719.4 }, { month: monthAt(0), amount: 724.5 }],
      usageHistory: [{ date: daysAgo(7), cpuUsage: 36, memoryUsage: 69 }, { date: daysAgo(1), cpuUsage: 38, memoryUsage: 72 }],
      activity: [{ description: "Database backup completed", occurredAt: daysAgo(1) }],
    },
    {
      resourceName: "legacy-build-runner",
      provider: "AWS",
      type: "Virtual Machine",
      region: "us-west-2",
      monthlyCost: 212.8,
      cpuUsage: 4,
      memoryUsage: 12,
      status: "Idle",
      lastActive: daysAgo(12),
      createdBy: ownerId,
      costHistory: [{ month: monthAt(-2), amount: 212.8 }, { month: monthAt(-1), amount: 212.8 }, { month: monthAt(0), amount: 212.8 }],
      usageHistory: [{ date: daysAgo(8), cpuUsage: 5, memoryUsage: 13 }, { date: daysAgo(1), cpuUsage: 4, memoryUsage: 12 }],
      activity: [{ description: "Idle usage detected", occurredAt: daysAgo(1) }],
    },
    {
      resourceName: "archive-data-bucket",
      provider: "Google Cloud",
      type: "Storage",
      region: "us-central1",
      monthlyCost: 86.4,
      cpuUsage: 0,
      memoryUsage: 0,
      status: "Active",
      lastActive: daysAgo(2),
      createdBy: ownerId,
      costHistory: [{ month: monthAt(-2), amount: 80.1 }, { month: monthAt(-1), amount: 83.6 }, { month: monthAt(0), amount: 86.4 }],
      usageHistory: [{ date: daysAgo(7), cpuUsage: 0, memoryUsage: 0 }, { date: daysAgo(1), cpuUsage: 0, memoryUsage: 0 }],
      activity: [{ description: "Storage usage reviewed", occurredAt: daysAgo(2) }],
    },
  ];

  const resourceIds = resources.map(() => new Types.ObjectId());
  const budgets = [
    {
      month: monthAt(0),
      budgetLimit: 1800,
      currentSpend: 1509.9,
      remainingBudget: 290.1,
      createdBy: ownerId,
    },
  ];
  const alerts = [
    {
      title: "Budget nearing monthly limit",
      severity: "Warning" as const,
      message: "Cloud spend has reached 84% of the monthly budget.",
      resourceId: null,
      createdBy: ownerId,
      resolved: false,
      resolvedAt: null,
    },
    {
      title: "Idle virtual machine detected",
      severity: "Information" as const,
      message: "legacy-build-runner has had low utilization for more than seven days.",
      resourceId: resourceIds[2],
      createdBy: ownerId,
      resolved: false,
      resolvedAt: null,
    },
  ];
  const recommendations = [
    {
      resourceId: resourceIds[2],
      createdBy: ownerId,
      title: "Stop idle compute resource",
      recommendation: "Decommission or schedule legacy-build-runner; usage has remained below the idle thresholds.",
      estimatedSavings: 212.8,
      priority: "High" as const,
      status: "Open" as const,
    },
    {
      resourceId: resourceIds[3],
      createdBy: ownerId,
      title: "Review archive storage tier",
      recommendation: "Move infrequently accessed archive data to a lower-cost storage class.",
      estimatedSavings: 24,
      priority: "Medium" as const,
      status: "Open" as const,
    },
  ];

  return {
    resources: resources.map((resource, index) => ({ ...resource, _id: resourceIds[index] })),
    budgets,
    alerts,
    recommendations,
  };
}
