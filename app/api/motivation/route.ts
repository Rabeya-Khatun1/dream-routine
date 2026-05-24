/**
 * NEW FILE — /api/motivation
 * GET: returns a daily motivational message.
 * Uses recent DailyLog data to personalize the message.
 * Falls back to a curated pool if no logs exist.
 */
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { mongooseConnect } from "@/lib/mongoose";
import DailyLog from "@/lib/models/DailyLog";

const FALLBACK_MESSAGES = [
  "Every expert was once a beginner. Keep going.",
  "Your dream is valid. Your effort is real. Trust the process.",
  "Small daily improvements lead to stunning long-term results.",
  "The secret of getting ahead is getting started.",
  "Discipline is choosing between what you want now and what you want most.",
  "You don't have to be great to start, but you have to start to be great.",
  "Progress, not perfection, is the goal.",
  "One day or day one — you decide.",
  "Consistency beats intensity every single time.",
  "Your future self is watching. Make them proud.",
];

function pickByDate(arr: string[]): string {
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
  );
  return arr[dayOfYear % arr.length];
}

export async function GET() {
  try {
    await mongooseConnect();

    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get last 7 days of logs to personalize (scoped to this user)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentLogs = await DailyLog.find({
      userId: session.user.id,
      date: { $gte: sevenDaysAgo.toISOString().slice(0, 10) },
    })
      .sort({ date: -1 })
      .limit(7)
      .lean();

    let message = pickByDate(FALLBACK_MESSAGES);
    let context = "general";

    if (recentLogs.length > 0) {
      const totalCompleted = recentLogs.reduce((s, l) => s + l.completedTasks.length, 0);
      const totalMissed = recentLogs.reduce((s, l) => s + l.missedTasks.length, 0);
      const rate = totalCompleted / Math.max(1, totalCompleted + totalMissed);

      if (rate >= 0.8) {
        message = "You're on fire! 🔥 Keep that momentum going — consistency is your superpower.";
        context = "high-performance";
      } else if (rate >= 0.5) {
        message = "Solid progress! You're more than halfway there. Push through the resistance.";
        context = "moderate";
      } else if (totalMissed > totalCompleted) {
        message = "Tough stretch, but you're still here. That counts. Reset, refocus, restart.";
        context = "struggling";
      }
    }

    return NextResponse.json({ message, context });
  } catch (e) {
    console.error("GET /api/motivation error", e);
    return NextResponse.json({
      message: pickByDate(FALLBACK_MESSAGES),
      context: "fallback",
    });
  }
}
