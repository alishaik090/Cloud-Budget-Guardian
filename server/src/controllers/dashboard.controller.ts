import type { RequestHandler } from "express";
import { Alert } from "../models/alert.model.js";
import { Budget } from "../models/budget.model.js";
import { Recommendation } from "../models/recommendation.model.js";
import { Resource } from "../models/resource.model.js";
import { calculatePotentialSavings, getBudgetSnapshot } from "../services/business-rules.js";
import { refreshIdleStatuses } from "./resources.controller.js";
import { refreshIdleRecommendations } from "../services/recommendations.service.js";
import { ensureBudgetAlert } from "../services/alerts.service.js";

function monthSequence(now = new Date()): string[] {
  return Array.from({ length: 6 }, (_value, index) => {
    const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5 + index, 1));
    return date.toISOString().slice(0, 7);
  });
}

export const getDashboard: RequestHandler = async (_request, response) => {
  const ownerId = (response.locals.auth as { userId: string }).userId;
  await refreshIdleStatuses(ownerId);
  await refreshIdleRecommendations(ownerId);
  const [resources, alerts, recommendations] = await Promise.all([
    Resource.find({ createdBy: ownerId }).select("provider type status monthlyCost costHistory activity resourceName").lean(),
    Alert.find({ createdBy: ownerId, resolved: false }).sort({ createdAt: -1 }).limit(5).lean(),
    Recommendation.find({ createdBy: ownerId, status: "Open" }).sort({ createdAt: -1 }).limit(5).populate("resourceId", "resourceName").lean(),
  ]);
  const currentMonth = new Date().toISOString().slice(0, 7);
  const budget = await Budget.findOne({ createdBy: ownerId, month: currentMonth }).lean();
  const monthlySpend = resources.reduce((sum, resource) => sum + resource.monthlyCost, 0);
  const snapshot = budget ? getBudgetSnapshot(budget.budgetLimit, monthlySpend) : null;
  if (budget && snapshot) await ensureBudgetAlert(ownerId, budget.month, snapshot.currentSpend, budget.budgetLimit);
  const costByMonth = new Map<string, number>();
  for (const resource of resources) {
    for (const entry of resource.costHistory) {
      costByMonth.set(entry.month, (costByMonth.get(entry.month) ?? 0) + entry.amount);
    }
  }
  const monthlyTrend = monthSequence().map((month) => ({ month, amount: costByMonth.get(month) ?? 0 }));
  const costByProvider = () => {
    const groups = new Map<string, number>();
    for (const resource of resources) {
      groups.set(resource.provider, (groups.get(resource.provider) ?? 0) + resource.monthlyCost);
    }
    return [...groups].map(([name, amount]) => ({ name, amount: Math.round(amount * 100) / 100 }));
  };
  const resourceDistribution = (key: "type" | "status") => {
    const groups = new Map<string, number>();
    for (const resource of resources) groups.set(String(resource[key]), (groups.get(String(resource[key])) ?? 0) + 1);
    return [...groups].map(([name, count]) => ({ name, count }));
  };
  const recentActivity = resources
    .flatMap((resource) => resource.activity.map((item) => ({
      resourceName: resource.resourceName,
      description: item.description,
      occurredAt: item.occurredAt,
    })))
    .sort((left, right) => right.occurredAt.getTime() - left.occurredAt.getTime())
    .slice(0, 5);
  const idleCount = resources.filter((resource) => resource.status === "Idle").length;

  response.json({
    data: {
      summary: {
        totalResources: resources.length,
        activeResources: resources.filter((resource) => resource.status === "Active").length,
        idleResources: idleCount,
        monthlyEstimatedCost: Math.round(monthlySpend * 100) / 100,
        budgetUsagePercent: snapshot?.percentUsed ?? 0,
        potentialSavings: calculatePotentialSavings(resources),
      },
      budget: budget && snapshot ? { ...budget, ...snapshot } : null,
      charts: {
        monthlyTrend,
        costByProvider: costByProvider(),
        resourceTypeDistribution: resourceDistribution("type"),
        resourceStatusDistribution: resourceDistribution("status"),
      },
      recentAlerts: alerts,
      recentActivity,
      recommendations,
    },
  });
};
