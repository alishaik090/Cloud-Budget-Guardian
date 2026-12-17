import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const alertSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    severity: { type: String, enum: ["Critical", "Warning", "Information"], required: true },
    message: { type: String, required: true, maxlength: 500 },
    resourceId: { type: Schema.Types.ObjectId, ref: "Resource", default: null },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    resolved: { type: Boolean, default: false, required: true },
    resolvedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

alertSchema.index({ createdBy: 1, resolved: 1, createdAt: -1 });

export type AlertDocument = InferSchemaType<typeof alertSchema>;
export const Alert = (models.Alert as Model<AlertDocument> | undefined) ?? model<AlertDocument>("Alert", alertSchema);
