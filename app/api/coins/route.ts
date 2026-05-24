/**
 * NEW FILE — /api/coins
 * GET: total balance + recent history (scoped to authenticated user)
 */
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { mongooseConnect } from "@/lib/mongoose";
import CoinLedger from "@/lib/models/CoinLedger";

export async function GET() {
  try {
    await mongooseConnect();

    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const entries = await CoinLedger.find({ userId: session.user.id })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();
    const balance = entries.reduce((sum, e) => sum + e.amount, 0);
    return NextResponse.json({ balance, history: entries });
  } catch (e) {
    console.error("GET /api/coins error", e);
    return NextResponse.json({ balance: 0, history: [], error: "Failed to fetch coins" }, { status: 500 });
  }
}
