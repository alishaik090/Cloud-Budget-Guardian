import { Types } from "mongoose";
import { Alert } from "../models/alert.model.js";
import { Budget } from "../models/budget.model.js";
import { Recommendation } from "../models/recommendation.model.js";
import { Resource } from "../models/resource.model.js";
import { createMockData } from "../fixtures/mock-data.js";

export async function seedMockDataForUser(ownerId: string): Promise<void> {
  if (process.env.SEED_DEMO_DATA !== "true") return;
  const existingResource = await Resource.exists({ createdBy: ownerId });
  if (existingResource) return;

  const fixtures = createMockData(new Types.ObjectId(ownerId), new Date());
  await Resource.insertMany(fixtures.resources);
  await Promise.all([
    Budget.insertMany(fixtures.budgets),
    Alert.insertMany(fixtures.alerts),
    Recommendation.insertMany(fixtures.recommendations),
  ]);
}
