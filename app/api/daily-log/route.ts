/**
 * NEW FILE — /api/daily-log
 * GET: fetch log for a specific date (defaults to today)
 * POST: create or update today's log (upsert by date)
 */
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { mongooseConnect } from "@/lib/mongoose";
import DailyLog from "@/lib/models/DailyLog";
import CoinLedger from "@/lib/models/CoinLedger";

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

export async function GET(request: Request) {
  try {
    await mongooseConnect();

    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const url = new URL(request.url);
    const date = url.searchParams.get("date") || todayStr();
    const log = await DailyLog.findOne({ userId: session.user.id, date }).lean();
    return NextResponse.json({ data: log || null });
  } catch (e) {
    console.error("GET /api/daily-log error", e);
    return NextResponse.json({ data: null, error: "Failed to fetch log" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await mongooseConnect();

    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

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
      { userId: session.user.id, date },
      { userId: session.user.id, completedTasks, missedTasks, timeSpent, failureNote, coinDelta },
      { upsert: true, new: true }
    ).lean();

    // Record coin transaction for this daily log
    if (coinDelta !== 0) {
      await CoinLedger.create({
        userId: session.user.id,
        transactionType: coinDelta > 0 ? "EARN" : "LOSS",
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
