/**
 * NEW FILE — AIPlan model
 * Stores AI-generated plans linked to a dream.
 * Completely new collection, no existing data affected.
 */
import mongoose, { Schema, Document, Model } from "mongoose";

export interface IAIPlan extends Document {
  dreamId: mongoose.Types.ObjectId;
  dreamTitle: string;
  dailyRoutine: string[];
  weeklyGoals: string[];
  monthlyMilestones: string[];
  rawPrompt?: string;
  createdAt: Date;
  updatedAt: Date;
}

const AIPlanSchema = new Schema<IAIPlan>(
  {
    dreamId: { type: Schema.Types.ObjectId, ref: "Dream", required: true },
    dreamTitle: { type: String, required: true },
    dailyRoutine: [{ type: String }],
    weeklyGoals: [{ type: String }],
    monthlyMilestones: [{ type: String }],
    rawPrompt: { type: String },
  },
  { timestamps: true }
);

const AIPlan: Model<IAIPlan> =
  mongoose.models.AIPlan || mongoose.model<IAIPlan>("AIPlan", AIPlanSchema);

export default AIPlan;
