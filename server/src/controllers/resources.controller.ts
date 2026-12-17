import type { RequestHandler } from "express";
import { Resource } from "../models/resource.model.js";
import { ensureIdleResourceAlert, resolveIdleResourceAlert } from "../services/alerts.service.js";
import { getResourceStatus } from "../services/business-rules.js";
import { AppError } from "../utils/app-error.js";

function currentUserId(response: Parameters<RequestHandler>[1]): string {
  return (response.locals.auth as { userId: string }).userId;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function refreshIdleStatuses(ownerId: string): Promise<void> {
  const resources = await Resource.find({ createdBy: ownerId, status: { $ne: "Stopped" } });
  const now = new Date();
  for (const resource of resources) {
    const previousStatus = resource.status;
    const status = getResourceStatus(resource, now);
    if (resource.status !== status) {
      resource.status = status;
      resource.activity.push({ description: `Status changed to ${status}`, occurredAt: now });
      await resource.save();
    }
    if (status === "Idle") await ensureIdleResourceAlert(ownerId, resource.id, resource.resourceName);
    if (previousStatus === "Idle" && status !== "Idle") await resolveIdleResourceAlert(ownerId, resource.id);
  }
}

export const listResources: RequestHandler = async (request, response) => {
  const ownerId = currentUserId(response);
  await refreshIdleStatuses(ownerId);
  const filter: Record<string, unknown> = { createdBy: ownerId };
  const { provider, type, status, search } = request.query;
  if (typeof provider === "string") filter.provider = provider;
  if (typeof type === "string") filter.type = type;
  if (typeof status === "string") filter.status = status;
  if (typeof search === "string" && search.trim()) {
    filter.resourceName = { $regex: escapeRegex(search.trim()), $options: "i" };
  }

  const page = Math.max(1, Number(request.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(request.query.limit) || 20));
  const sortBy = typeof request.query.sortBy === "string" && ["resourceName", "provider", "type", "region", "monthlyCost", "cpuUsage", "memoryUsage", "status", "lastActive", "createdAt"].includes(request.query.sortBy)
    ? request.query.sortBy
    : "createdAt";
  const direction = request.query.order === "asc" ? 1 : -1;
  const [resources, total] = await Promise.all([
    Resource.find(filter).sort({ [sortBy]: direction }).skip((page - 1) * limit).limit(limit).lean(),
    Resource.countDocuments(filter),
  ]);
  response.json({ data: resources, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
};

export const getResource: RequestHandler = async (request, response) => {
  const resource = await Resource.findOne({ _id: request.params.id, createdBy: currentUserId(response) }).lean();
  if (!resource) throw new AppError("Resource not found", 404);
  response.json({ data: resource });
};

export const createResource: RequestHandler = async (request, response) => {
  const ownerId = currentUserId(response);
  const values = request.body as Record<string, unknown>;
  const resource = new Resource({
    resourceName: values.resourceName,
    provider: values.provider,
    type: values.type,
    region: values.region,
    monthlyCost: values.monthlyCost,
    cpuUsage: values.cpuUsage,
    memoryUsage: values.memoryUsage,
    lastActive: values.lastActive,
    status: getResourceStatus({
      cpuUsage: Number(values.cpuUsage),
      memoryUsage: Number(values.memoryUsage),
      lastActive: new Date(String(values.lastActive)),
    }),
    createdBy: ownerId,
    activity: [{ description: "Resource added", occurredAt: new Date() }],
  });
  await resource.save();
  if (resource.status === "Idle") await ensureIdleResourceAlert(ownerId, resource.id, resource.resourceName);
  response.status(201).json({ data: resource });
};

export const updateResource: RequestHandler = async (request, response) => {
  const resource = await Resource.findOne({ _id: request.params.id, createdBy: currentUserId(response) });
  if (!resource) throw new AppError("Resource not found", 404);

  const fields = ["resourceName", "provider", "type", "region", "monthlyCost", "cpuUsage", "memoryUsage", "lastActive"] as const;
  for (const field of fields) {
    if (request.body[field] !== undefined) resource.set(field, request.body[field]);
  }
  const previousStatus = resource.status;
  resource.status = getResourceStatus(resource);
  if (resource.status !== previousStatus) {
    resource.activity.push({ description: `Status changed to ${resource.status}`, occurredAt: new Date() });
  }
  await resource.save();
  if (resource.status === "Idle") {
    await ensureIdleResourceAlert(currentUserId(response), resource.id, resource.resourceName);
  } else if (previousStatus === "Idle") {
    await resolveIdleResourceAlert(currentUserId(response), resource.id);
  }
  response.json({ data: resource });
};

export const deleteResource: RequestHandler = async (request, response) => {
  const resource = await Resource.findOneAndDelete({ _id: request.params.id, createdBy: currentUserId(response) });
  if (!resource) throw new AppError("Resource not found", 404);
  response.status(204).send();
};
