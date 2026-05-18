/**
 * UPDATED — DailyLog model
 * Added: userId, unique compound index (userId + date) prevents duplicate logs per user per day.
 * All existing fields preserved — fully backward compatible.
 */
import mongoose, { Schema, Document, Model } from "mongoose";

export interface IDailyLog extends Document {
  userId: string;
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
    userId: { type: String, required: true, index: true },
    date: { type: String, required: true }, // YYYY-MM-DD
    completedTasks: [{ type: String, maxlength: 300 }],
    missedTasks: [{ type: String, maxlength: 300 }],
    timeSpent: { type: Number, default: 0, min: 0, max: 1440 },
    failureNote: { type: String, trim: true, maxlength: 1000 },
    coinDelta: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// One log per user per day — prevents duplicates
DailyLogSchema.index({ userId: 1, date: 1 }, { unique: true });
// Fast date-range queries for analytics
DailyLogSchema.index({ userId: 1, createdAt: -1 });

const DailyLog: Model<IDailyLog> =
  mongoose.models.DailyLog ||
  mongoose.model<IDailyLog>("DailyLog", DailyLogSchema);

export default DailyLog;
