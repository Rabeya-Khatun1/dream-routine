/**
 * NEW FILE — CoinLedger model
 * Independent coin system. +1 for completed tasks, -1 for missed.
 * Completely separate from existing collections.
 */
import mongoose, { Schema, Document, Model } from "mongoose";

export interface ICoinLedger extends Document {
  amount: number; // +1 or -1
  reason: string;
  routineId?: mongoose.Types.ObjectId;
  dailyLogId?: mongoose.Types.ObjectId;
  createdAt: Date;
}

const CoinLedgerSchema = new Schema<ICoinLedger>(
  {
    amount: { type: Number, required: true },
    reason: { type: String, required: true, trim: true },
    routineId: { type: Schema.Types.ObjectId, ref: "Routine" },
    dailyLogId: { type: Schema.Types.ObjectId, ref: "DailyLog" },
  },
  { timestamps: true }
);

const CoinLedger: Model<ICoinLedger> =
  mongoose.models.CoinLedger ||
  mongoose.model<ICoinLedger>("CoinLedger", CoinLedgerSchema);

export default CoinLedger;
