/**
 * UPDATED — Dream model
 * Added: userId for multi-user support, compound indexes for performance.
 * All existing fields preserved — fully backward compatible.
 */
import mongoose, { Schema, Document, Model } from "mongoose";

export interface IDream extends Document {
  userId: string;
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
    userId: { type: String, required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, trim: true, maxlength: 1000 },
    priority: { type: String, enum: ["low", "medium", "high"], default: "medium" },
    deadline: { type: Date },
    aiPlanId: { type: Schema.Types.ObjectId, ref: "AIPlan" },
  },
  { timestamps: true }
);

// Compound index: fast per-user queries sorted by creation time
DreamSchema.index({ userId: 1, createdAt: -1 });

const Dream: Model<IDream> =
  mongoose.models.Dream || mongoose.model<IDream>("Dream", DreamSchema);

export default Dream;
