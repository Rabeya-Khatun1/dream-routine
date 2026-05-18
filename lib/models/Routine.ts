/**
 * UPDATED — Routine model
 * Added: userId, lastCoinAwardedAt (prevents duplicate coin awards).
 * All existing fields preserved — fully backward compatible.
 */
import mongoose, { Schema, Document, Model } from "mongoose";

export interface IRoutine extends Document {
  userId: string;
  title: string;
  description?: string;
  duration?: number; // minutes
  completed?: boolean;
  dreamId?: mongoose.Types.ObjectId;
  /** Tracks when a coin was last awarded to prevent duplicates */
  lastCoinAwardedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const RoutineSchema = new Schema<IRoutine>(
  {
    userId: { type: String, required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, trim: true, maxlength: 500 },
    duration: { type: Number, min: 1, max: 1440 }, // max 24h in minutes
    completed: { type: Boolean, default: false },
    dreamId: { type: Schema.Types.ObjectId, ref: "Dream" },
    lastCoinAwardedAt: { type: Date },
  },
  { timestamps: true }
);

// Compound index: fast per-user queries
RoutineSchema.index({ userId: 1, createdAt: -1 });
RoutineSchema.index({ userId: 1, completed: 1 });

const Routine: Model<IRoutine> =
  mongoose.models.Routine || mongoose.model<IRoutine>("Routine", RoutineSchema);

export default Routine;
