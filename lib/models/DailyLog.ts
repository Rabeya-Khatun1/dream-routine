/**
 * NEW FILE — DailyLog model
 * New collection for daily tracking. Does NOT modify any existing collection.
 */
import mongoose, { Schema, Document, Model } from "mongoose";

export interface IDailyLog extends Document {
  date: string; // YYYY-MM-DD
  completedTasks: string[];
  missedTasks: string[];
  timeSpent: number; // total minutes
  failureNote?: string;
  coinDelta: number; // net coins earned/lost this day
  createdAt: Date;
  updatedAt: Date;
}

const DailyLogSchema = new Schema<IDailyLog>(
  {
    date: { type: String, required: true, index: true }, // YYYY-MM-DD
    completedTasks: [{ type: String }],
    missedTasks: [{ type: String }],
    timeSpent: { type: Number, default: 0 },
    failureNote: { type: String, trim: true },
    coinDelta: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Ensure one log per day
DailyLogSchema.index({ date: 1 }, { unique: true });

const DailyLog: Model<IDailyLog> =
  mongoose.models.DailyLog ||
  mongoose.model<IDailyLog>("DailyLog", DailyLogSchema);

export default DailyLog;
