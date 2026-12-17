import { Alert } from "../models/alert.model.js";
import { getBudgetAlertSeverity } from "./business-rules.js";

export async function ensureBudgetAlert(ownerId: string, month: string, currentSpend: number, budgetLimit: number): Promise<void> {
  const severity = getBudgetAlertSeverity(currentSpend, budgetLimit);
  if (!severity) return;

  if (severity === "Critical") {
    await Alert.updateMany(
      { createdBy: ownerId, title: "Budget nearing monthly limit", resolved: false },
      { $set: { resolved: true, resolvedAt: new Date() } },
    );
  }
  const title = severity === "Critical" ? "Budget exceeded" : "Budget nearing monthly limit";
  const message = severity === "Critical"
    ? `${month} cloud spend has reached ${currentSpend.toFixed(2)} against a ${budgetLimit.toFixed(2)} budget.`
    : `${month} cloud spend has reached at least 80% of the ${budgetLimit.toFixed(2)} budget.`;
  await Alert.findOneAndUpdate(
    { createdBy: ownerId, title, resolved: false },
    { $set: { severity, message }, $setOnInsert: { createdBy: ownerId, resourceId: null, resolved: false } },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );
}

export async function resolveIdleResourceAlert(ownerId: string, resourceId: string): Promise<void> {
  await Alert.updateMany(
    { createdBy: ownerId, resourceId, title: "Idle virtual machine detected", resolved: false },
    { $set: { resolved: true, resolvedAt: new Date() } },
  );
}

export async function ensureIdleResourceAlert(ownerId: string, resourceId: string, resourceName: string): Promise<void> {
  await Alert.findOneAndUpdate(
    { createdBy: ownerId, resourceId, title: "Idle virtual machine detected", resolved: false },
    {
      $set: { severity: "Warning", message: `${resourceName} has had low utilization for more than seven days.` },
      $setOnInsert: { createdBy: ownerId, resourceId, resolved: false },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );
}
