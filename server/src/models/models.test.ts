import { Types } from "mongoose";
import { describe, expect, it } from "vitest";
import { Alert } from "./alert.model.js";
import { Budget } from "./budget.model.js";
import { Recommendation } from "./recommendation.model.js";
import { Resource } from "./resource.model.js";
import { User } from "./user.model.js";
import { createMockData } from "../fixtures/mock-data.js";

const ownerId = new Types.ObjectId();

describe("persistence models", () => {
  it("validates the core user, resource, budget, alert, and recommendation shapes", async () => {
    const user = new User({ name: "Riley Cloud", email: "riley@example.com", passwordHash: "hashed-password" });
    const resource = new Resource({
      resourceName: "api-vm",
      provider: "AWS",
      type: "Virtual Machine",
      region: "us-east-1",
      monthlyCost: 50,
      cpuUsage: 5,
      memoryUsage: 10,
      status: "Active",
      lastActive: new Date(),
      createdBy: ownerId,
    });
    const budget = new Budget({ month: "2026-12", budgetLimit: 500, currentSpend: 100, remainingBudget: 400, createdBy: ownerId });
    const alert = new Alert({ title: "Budget warning", severity: "Warning", message: "Spend is above 80%.", createdBy: ownerId });
    const recommendation = new Recommendation({
      resourceId: new Types.ObjectId(),
      createdBy: ownerId,
      title: "Right-size VM",
      recommendation: "Reduce the instance size.",
      estimatedSavings: 20,
      priority: "Medium",
    });
    const errors = await Promise.all([user, resource, budget, alert, recommendation].map((document) => document.validate().catch((error: unknown) => error)));

    expect(errors).toEqual([undefined, undefined, undefined, undefined, undefined]);
    expect(User.schema.path("passwordHash").options.select).toBe(false);
  });

  it("rejects out-of-range usage, malformed budget months, and invalid alert severity", async () => {
    const resource = new Resource({
      resourceName: "api-vm",
      provider: "AWS",
      type: "Virtual Machine",
      region: "us-east-1",
      monthlyCost: 50,
      cpuUsage: 101,
      memoryUsage: 10,
      lastActive: new Date(),
      createdBy: ownerId,
    });
    const budget = new Budget({ month: "December", budgetLimit: 500, createdBy: ownerId });
    const alert = new Alert({ title: "Oops", severity: "Urgent", message: "Invalid enum", createdBy: ownerId });

    await expect(resource.validate()).rejects.toHaveProperty("errors.cpuUsage");
    await expect(budget.validate()).rejects.toHaveProperty("errors.month");
    await expect(alert.validate()).rejects.toHaveProperty("errors.severity");
  });
});

describe("mock fixtures", () => {
  it("returns representative provider, budget, alert, and savings recommendation data for an owner", () => {
    const data = createMockData(ownerId);
    expect(data.resources).toHaveLength(4);
    expect(new Set(data.resources.map((resource) => resource.provider)).size).toBe(3);
    expect(data.resources.every((resource) => resource.createdBy.equals(ownerId))).toBe(true);
    expect(data.budgets[0].remainingBudget).toBeCloseTo(data.budgets[0].budgetLimit - data.budgets[0].currentSpend, 2);
    expect(data.budgets[0].month).toBe("2026-12");
    expect(data.budgets[0].currentSpend).toBe(data.resources.reduce((total, resource) => total + resource.monthlyCost, 0));
    expect(data.recommendations.find((item) => item.title === "Stop idle compute resource")?.estimatedSavings).toBe(212.8);
  });

  it("uses the supplied date for sample budget and cost-history periods", () => {
    const data = createMockData(ownerId, new Date("2027-06-15T00:00:00.000Z"));
    expect(data.budgets[0].month).toBe("2027-06");
    expect(data.resources[0].costHistory.map((entry) => entry.month)).toEqual(["2027-04", "2027-05", "2027-06"]);
  });
});
