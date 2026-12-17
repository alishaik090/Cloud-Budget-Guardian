import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const recommendationSchema = new Schema(
  {
    resourceId: { type: Schema.Types.ObjectId, ref: "Resource", required: true, index: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    recommendation: { type: String, required: true, maxlength: 600 },
    estimatedSavings: { type: Number, required: true, min: 0 },
    priority: { type: String, enum: ["High", "Medium", "Low"], required: true },
    status: { type: String, enum: ["Open", "In Progress", "Dismissed", "Applied"], default: "Open", required: true },
  },
  { timestamps: true },
);

recommendationSchema.index({ createdBy: 1, status: 1, priority: 1 });

export type RecommendationDocument = InferSchemaType<typeof recommendationSchema>;
export const Recommendation = (models.Recommendation as Model<RecommendationDocument> | undefined)
  ?? model<RecommendationDocument>("Recommendation", recommendationSchema);
