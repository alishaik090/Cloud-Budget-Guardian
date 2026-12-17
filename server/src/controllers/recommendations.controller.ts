import type { RequestHandler } from "express";
import { Recommendation } from "../models/recommendation.model.js";
import { refreshIdleRecommendations } from "../services/recommendations.service.js";

export const listRecommendations: RequestHandler = async (_request, response) => {
  const ownerId = (response.locals.auth as { userId: string }).userId;
  await refreshIdleRecommendations(ownerId);
  const recommendations = await Recommendation.find({ createdBy: ownerId })
    .sort({ priority: 1, createdAt: -1 })
    .limit(100)
    .populate("resourceId", "resourceName provider type region monthlyCost status");
  response.json({ data: recommendations });
};
