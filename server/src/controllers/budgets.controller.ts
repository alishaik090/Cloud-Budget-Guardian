import type { RequestHandler } from "express";
import { Budget } from "../models/budget.model.js";
import { Resource } from "../models/resource.model.js";
import { ensureBudgetAlert } from "../services/alerts.service.js";
import { getBudgetSnapshot } from "../services/business-rules.js";
import { AppError } from "../utils/app-error.js";

function currentUserId(response: Parameters<RequestHandler>[1]): string {
  return (response.locals.auth as { userId: string }).userId;
}

async function updateSpend(ownerId: string, month: string, budgetLimit: number) {
  const resources = await Resource.find({ createdBy: ownerId }).select("monthlyCost costHistory").lean();
  const currentMonth = new Date().toISOString().slice(0, 7);
  const currentSpend = Math.round(resources.reduce((total, resource) => {
    const historicalCost = resource.costHistory?.find((entry) => entry.month === month)?.amount;
    return total + (historicalCost ?? (month === currentMonth ? resource.monthlyCost : 0));
  }, 0) * 100) / 100;
  const snapshot = getBudgetSnapshot(budgetLimit, currentSpend);
  await ensureBudgetAlert(ownerId, month, snapshot.currentSpend, budgetLimit);
  return snapshot;
}

export const listBudgets: RequestHandler = async (_request, response) => {
  const ownerId = currentUserId(response);
  const budgets = await Budget.find({ createdBy: ownerId }).sort({ month: -1 });
  const updated = await Promise.all(budgets.map(async (budget) => {
    const snapshot = await updateSpend(ownerId, budget.month, budget.budgetLimit);
    budget.currentSpend = snapshot.currentSpend;
    budget.remainingBudget = snapshot.remainingBudget;
    await budget.save();
    return { ...budget.toObject(), ...snapshot };
  }));
  response.json({ data: updated });
};

export const createBudget: RequestHandler = async (request, response) => {
  const ownerId = currentUserId(response);
  const { month, budgetLimit } = request.body as { month: string; budgetLimit: number };
  const existing = await Budget.findOne({ createdBy: ownerId, month }).lean();
  if (existing) throw new AppError("A budget already exists for this month", 409);

  const snapshot = await updateSpend(ownerId, month, budgetLimit);
  const budget = await Budget.create({ month, ...snapshot, createdBy: ownerId });
  response.status(201).json({ data: budget });
};

export const updateBudget: RequestHandler = async (request, response) => {
  const ownerId = currentUserId(response);
  const budget = await Budget.findOne({ _id: request.params.id, createdBy: ownerId });
  if (!budget) throw new AppError("Budget not found", 404);
  if (request.body.month !== undefined) budget.month = request.body.month;
  if (request.body.budgetLimit !== undefined) budget.budgetLimit = request.body.budgetLimit;
  const snapshot = await updateSpend(ownerId, budget.month, budget.budgetLimit);
  budget.currentSpend = snapshot.currentSpend;
  budget.remainingBudget = snapshot.remainingBudget;
  await budget.save();
  response.json({ data: { ...budget.toObject(), ...snapshot } });
};

export const deleteBudget: RequestHandler = async (request, response) => {
  const budget = await Budget.findOneAndDelete({ _id: request.params.id, createdBy: currentUserId(response) });
  if (!budget) throw new AppError("Budget not found", 404);
  response.status(204).send();
};
