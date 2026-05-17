/**
 * NEW FILE — /api/daily-log
 * GET: fetch log for a specific date (defaults to today)
 * POST: create or update today's log (upsert by date)
 */
import { NextResponse } from "next/server";
import { mongooseConnect } from "@/lib/mongoose";
import DailyLog from "@/lib/models/DailyLog";
import CoinLedger from "@/lib/models/CoinLedger";

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

export async function GET(request: Request) {
  try {
    await mongooseConnect();
    const url = new URL(request.url);
    const date = url.searchParams.get("date") || todayStr();
    const log = await DailyLog.findOne({ date }).lean();
    return NextResponse.json({ data: log || null });
  } catch (e) {
    console.error("GET /api/daily-log error", e);
    return NextResponse.json({ data: null, error: "Failed to fetch log" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await mongooseConnect();
    const body = await request.json();
    const {
      date = todayStr(),
      completedTasks = [],
      missedTasks = [],
      timeSpent = 0,
      failureNote,
    } = body;

    const coinDelta = completedTasks.length - missedTasks.length;

    const log = await DailyLog.findOneAndUpdate(
      { date },
      { completedTasks, missedTasks, timeSpent, failureNote, coinDelta },
      { upsert: true, new: true }
    ).lean();

    // Record coin transaction for this daily log
    if (coinDelta !== 0) {
      await CoinLedger.create({
        amount: coinDelta,
        reason: `Daily log ${date}: ${completedTasks.length} completed, ${missedTasks.length} missed`,
        dailyLogId: (log as any)._id,
      });
    }

    return NextResponse.json({ data: log }, { status: 201 });
  } catch (e) {
    console.error("POST /api/daily-log error", e);
    return NextResponse.json({ error: "Failed to save log" }, { status: 500 });
  }
}
