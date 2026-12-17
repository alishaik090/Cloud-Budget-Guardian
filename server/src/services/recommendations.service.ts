import { Recommendation } from "../models/recommendation.model.js";
import { Resource } from "../models/resource.model.js";

export async function refreshIdleRecommendations(ownerId: string): Promise<void> {
  const idleResources = await Resource.find({ createdBy: ownerId, status: "Idle" }).select("_id resourceName monthlyCost").lean();
  await Promise.all(idleResources.map((resource) => Recommendation.findOneAndUpdate(
    { createdBy: ownerId, resourceId: resource._id, title: "Stop idle compute resource" },
    {
      $set: {
        recommendation: `${resource.resourceName} is idle. Stop or schedule it to avoid paying for unused compute.`,
        estimatedSavings: resource.monthlyCost,
        priority: resource.monthlyCost >= 100 ? "High" : "Medium",
      },
      $setOnInsert: { createdBy: ownerId, resourceId: resource._id, title: "Stop idle compute resource", status: "Open" },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  )));
}
