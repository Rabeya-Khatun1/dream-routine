/**
 * UPDATED — AIPlan model
 * Added: userId, generatedBy field (mock vs openai).
 * All existing fields preserved — fully backward compatible.
 */
import mongoose, { Schema, Document, Model } from "mongoose";

export interface IAIPlan extends Document {
  userId: string;
  dreamId: mongoose.Types.ObjectId;
  dreamTitle: string;
  dailyRoutine: string[];
  weeklyGoals: string[];
  monthlyMilestones: string[];
  rawPrompt?: string;
  generatedBy: "mock" | "openai";
  createdAt: Date;
  updatedAt: Date;
}

const AIPlanSchema = new Schema<IAIPlan>(
  {
    userId: { type: String, required: true, index: true },
    dreamId: { type: Schema.Types.ObjectId, ref: "Dream", required: true },
    dreamTitle: { type: String, required: true, maxlength: 200 },
    dailyRoutine: [{ type: String, maxlength: 500 }],
    weeklyGoals: [{ type: String, maxlength: 500 }],
    monthlyMilestones: [{ type: String, maxlength: 500 }],
    rawPrompt: { type: String, maxlength: 500 },
    generatedBy: { type: String, enum: ["mock", "openai"], default: "mock" },
  },
  { timestamps: true }
);

AIPlanSchema.index({ userId: 1, dreamId: 1 });

const AIPlan: Model<IAIPlan> =
  mongoose.models.AIPlan || mongoose.model<IAIPlan>("AIPlan", AIPlanSchema);

export default AIPlan;
