import type { RequestHandler } from "express";
import { body } from "express-validator";
import { Alert } from "../models/alert.model.js";
import { AppError } from "../utils/app-error.js";

export const updateAlertValidation = [body("resolved").isBoolean().withMessage("Resolved must be a boolean").toBoolean()];

export const listAlerts: RequestHandler = async (request, response) => {
  const filter: Record<string, unknown> = { createdBy: (response.locals.auth as { userId: string }).userId };
  if (request.query.resolved === "true") filter.resolved = true;
  if (request.query.resolved === "false") filter.resolved = false;
  const alerts = await Alert.find(filter).sort({ createdAt: -1 }).limit(100).populate("resourceId", "resourceName provider type");
  response.json({ data: alerts });
};

export const updateAlert: RequestHandler = async (request, response) => {
  const resolved = Boolean(request.body.resolved);
  const alert = await Alert.findOneAndUpdate(
    { _id: request.params.id, createdBy: (response.locals.auth as { userId: string }).userId },
    { $set: { resolved, resolvedAt: resolved ? new Date() : null } },
    { new: true, runValidators: true },
  );
  if (!alert) throw new AppError("Alert not found", 404);
  response.json({ data: alert });
};
