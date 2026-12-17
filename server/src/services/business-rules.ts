export interface ResourceUsage {
  cpuUsage: number;
  memoryUsage: number;
  lastActive: Date;
  status?: "Active" | "Idle" | "Stopped";
}

export function isIdleResource(resource: ResourceUsage, now = new Date()): boolean {
  const idleCutoff = now.getTime() - 7 * 24 * 60 * 60 * 1000;
  return resource.cpuUsage < 10 && resource.memoryUsage < 20 && resource.lastActive.getTime() < idleCutoff;
}

export function getResourceStatus(resource: ResourceUsage, now = new Date()): "Active" | "Idle" | "Stopped" {
  if (resource.status === "Stopped") return "Stopped";
  return isIdleResource(resource, now) ? "Idle" : "Active";
}

export function getBudgetSnapshot(budgetLimit: number, currentSpend: number) {
  const displayedSpend = roundCurrency(currentSpend);
  const percentUsed = budgetLimit > 0 ? (displayedSpend / budgetLimit) * 100 : 0;
  return {
    budgetLimit,
    currentSpend: displayedSpend,
    remainingBudget: roundCurrency(Math.max(0, budgetLimit - displayedSpend)),
    percentUsed: roundCurrency(percentUsed),
  };
}

export function getBudgetAlertSeverity(currentSpend: number, budgetLimit: number): "Critical" | "Warning" | null {
  if (currentSpend >= budgetLimit) return "Critical";
  if (currentSpend >= budgetLimit * 0.8) return "Warning";
  return null;
}

export function calculatePotentialSavings(resources: Array<{ status: string; monthlyCost: number }>): number {
  return roundCurrency(resources.reduce((total, resource) => total + (resource.status === "Idle" ? resource.monthlyCost : 0), 0));
}

function roundCurrency(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}
