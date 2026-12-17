import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const resourceSchema = new Schema(
  {
    resourceName: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
    provider: { type: String, enum: ["AWS", "Azure", "Google Cloud"], required: true },
    type: {
      type: String,
      enum: ["Virtual Machine", "Database", "Storage", "Kubernetes Cluster", "Load Balancer", "Container", "Serverless Function"],
      required: true,
    },
    region: { type: String, required: true, trim: true, maxlength: 80 },
    monthlyCost: { type: Number, required: true, min: 0 },
    cpuUsage: { type: Number, required: true, min: 0, max: 100 },
    memoryUsage: { type: Number, required: true, min: 0, max: 100 },
    status: { type: String, enum: ["Active", "Idle", "Stopped"], default: "Active", required: true },
    lastActive: { type: Date, required: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    costHistory: [
      {
        month: { type: String, required: true },
        amount: { type: Number, required: true, min: 0 },
      },
    ],
    usageHistory: [
      {
        date: { type: Date, required: true },
        cpuUsage: { type: Number, required: true, min: 0, max: 100 },
        memoryUsage: { type: Number, required: true, min: 0, max: 100 },
      },
    ],
    activity: [
      {
        description: { type: String, required: true, maxlength: 240 },
        occurredAt: { type: Date, required: true },
      },
    ],
  },
  { timestamps: true },
);

resourceSchema.index({ createdBy: 1, provider: 1, status: 1 });
resourceSchema.index({ createdBy: 1, resourceName: "text" });

export type ResourceDocument = InferSchemaType<typeof resourceSchema>;
export const Resource = (models.Resource as Model<ResourceDocument> | undefined) ?? model<ResourceDocument>("Resource", resourceSchema);
