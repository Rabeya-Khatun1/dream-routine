/**
 * UPDATED — CoinLedger model
 * Added: userId, transactionType (EARN/LOSS), idempotencyKey (prevents duplicates).
 * All existing fields preserved — fully backward compatible.
 */
import mongoose, { Schema, Document, Model } from "mongoose";

export type CoinTransactionType = "EARN" | "LOSS" | "ADJUSTMENT";

export interface ICoinLedger extends Document {
  userId: string;
  amount: number; // positive = earn, negative = loss
  transactionType: CoinTransactionType;
  reason: string;
  /** Unique key to prevent duplicate coin awards for the same action */
  idempotencyKey?: string;
  routineId?: mongoose.Types.ObjectId;
  dailyLogId?: mongoose.Types.ObjectId;
  createdAt: Date;
}

const CoinLedgerSchema = new Schema<ICoinLedger>(
  {
    userId: { type: String, required: true, index: true },
    amount: { type: Number, required: true },
    transactionType: {
      type: String,
      enum: ["EARN", "LOSS", "ADJUSTMENT"],
      required: true,
    },
    reason: { type: String, required: true, trim: true, maxlength: 500 },
    idempotencyKey: { type: String, sparse: true },
    routineId: { type: Schema.Types.ObjectId, ref: "Routine" },
    dailyLogId: { type: Schema.Types.ObjectId, ref: "DailyLog" },
  },
  { timestamps: true }
);

// Prevent duplicate transactions for the same action
CoinLedgerSchema.index({ idempotencyKey: 1 }, { unique: true, sparse: true });
// Fast per-user balance queries
CoinLedgerSchema.index({ userId: 1, createdAt: -1 });

const CoinLedger: Model<ICoinLedger> =
  mongoose.models.CoinLedger ||
  mongoose.model<ICoinLedger>("CoinLedger", CoinLedgerSchema);

export default CoinLedger;
