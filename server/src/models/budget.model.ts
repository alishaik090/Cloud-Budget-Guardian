import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const budgetSchema = new Schema(
  {
    month: { type: String, required: true, match: /^\d{4}-(0[1-9]|1[0-2])$/ },
    budgetLimit: { type: Number, required: true, min: 0.01 },
    currentSpend: { type: Number, required: true, min: 0, default: 0 },
    remainingBudget: { type: Number, required: true, default: 0 },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  },
  { timestamps: true },
);

budgetSchema.index({ createdBy: 1, month: 1 }, { unique: true });

export type BudgetDocument = InferSchemaType<typeof budgetSchema>;
export const Budget = (models.Budget as Model<BudgetDocument> | undefined) ?? model<BudgetDocument>("Budget", budgetSchema);
