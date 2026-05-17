/**
 * NEW FILE — Dream model
 * Stores user dreams with optional priority, deadline, and AI plan reference.
 * Backward-compatible: all new fields are optional.
 */
import mongoose, { Schema, Document, Model } from "mongoose";

export interface IDream extends Document {
  title: string;
  description?: string;
  priority?: "low" | "medium" | "high";
  deadline?: Date;
  aiPlanId?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const DreamSchema = new Schema<IDream>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    priority: { type: String, enum: ["low", "medium", "high"], default: "medium" },
    deadline: { type: Date },
    aiPlanId: { type: Schema.Types.ObjectId, ref: "AIPlan" },
  },
  { timestamps: true }
);

const Dream: Model<IDream> =
  mongoose.models.Dream || mongoose.model<IDream>("Dream", DreamSchema);

export default Dream;
