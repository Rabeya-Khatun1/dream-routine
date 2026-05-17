/**
 * NEW FILE — Routine model
 * Stores daily routine tasks. duration and completed are new optional fields.
 */
import mongoose, { Schema, Document, Model } from "mongoose";

export interface IRoutine extends Document {
  title: string;
  description?: string;
  duration?: number; // minutes
  completed?: boolean;
  dreamId?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const RoutineSchema = new Schema<IRoutine>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    duration: { type: Number, min: 1 }, // minutes
    completed: { type: Boolean, default: false },
    dreamId: { type: Schema.Types.ObjectId, ref: "Dream" },
  },
  { timestamps: true }
);

const Routine: Model<IRoutine> =
  mongoose.models.Routine || mongoose.model<IRoutine>("Routine", RoutineSchema);

export default Routine;
