import { describe, expect, it } from "vitest";
import {
  calculatePotentialSavings,
  getBudgetAlertSeverity,
  getBudgetSnapshot,
  getResourceStatus,
  isIdleResource,
} from "./business-rules.js";

const now = new Date("2026-12-17T00:00:00.000Z");

describe("cloud cost business rules", () => {
  it("detects idle resources only when all three thresholds are met", () => {
    const idle = { cpuUsage: 9.99, memoryUsage: 19.99, lastActive: new Date("2026-12-09T23:59:59.999Z") };
    expect(isIdleResource(idle, now)).toBe(true);
    expect(isIdleResource({ ...idle, cpuUsage: 10 }, now)).toBe(false);
    expect(isIdleResource({ ...idle, memoryUsage: 20 }, now)).toBe(false);
    expect(isIdleResource({ ...idle, lastActive: new Date("2026-12-10T00:00:00.000Z") }, now)).toBe(false);
    expect(getResourceStatus({ ...idle, status: "Stopped" }, now)).toBe("Stopped");
  });

  it("calculates budget percentage, remaining amount, and warning/critical boundaries", () => {
    expect(getBudgetSnapshot(100, 79.995)).toEqual({
      budgetLimit: 100,
      currentSpend: 80,
      remainingBudget: 20,
      percentUsed: 80,
    });
    expect(getBudgetAlertSeverity(79.99, 100)).toBeNull();
    expect(getBudgetAlertSeverity(80, 100)).toBe("Warning");
    expect(getBudgetAlertSeverity(100, 100)).toBe("Critical");
    expect(getBudgetSnapshot(100, 120).remainingBudget).toBe(0);
  });

  it("sums savings from idle resources only", () => {
    expect(calculatePotentialSavings([
      { status: "Idle", monthlyCost: 212.8 },
      { status: "Active", monthlyCost: 100 },
      { status: "Idle", monthlyCost: 24.005 },
    ])).toBe(236.81);
  });
});
