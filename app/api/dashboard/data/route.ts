import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { generateMockData } from "../../../components/DashboardCharts";
import { mongooseConnect } from "@/lib/mongoose";

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(request.url);
  const daysParam = url.searchParams.get("days") || "30";
  const days = Math.max(7, Math.min(365, Number(daysParam) || 30));

  // Try DB if configured
  try {
    await mongooseConnect();
    const db = (await import("mongoose")).connection.db;
    const collections = await db.listCollections().toArray();
    // prefer a collection named 'trackings' if exists
    const collName = collections.find((c) => c.name.toLowerCase().includes("tracking"))?.name || collections[0]?.name;
    if (collName) {
      const coll = db.collection(collName);
      const docs = await coll.find({}).sort({ _id: -1 }).limit(1000).toArray();
      if (docs && docs.length > 0) {
        // attempt to map documents to date/completion/productivity
        const rows = docs.map((d: any) => {
          const date = (d.date || d.loggedAt || d.createdAt || d.created_at || new Date()).toString();
          const parsed = new Date(date);
          const day = parsed.toISOString().slice(0, 10);
          const completion = typeof d.completion === "number" ? Math.max(0, Math.min(1, d.completion)) : d.completed ? 1 : 0;
          const productivity = typeof d.productivity === "number" ? Math.max(0, Math.min(100, d.productivity)) : Math.round(completion * 100);
          return { day, completion, productivity };
        });
        // aggregate by day
        const agg: Record<string, { completionSum: number; count: number; productivitySum: number }> = {};
        for (const r of rows) {
          if (!agg[r.day]) agg[r.day] = { completionSum: 0, count: 0, productivitySum: 0 };
          agg[r.day].completionSum += r.completion;
          agg[r.day].productivitySum += r.productivity;
          agg[r.day].count += 1;
        }
        const out = Object.keys(agg)
          .sort()
          .slice(-days)
          .map((day) => {
            const v = agg[day];
            return { date: day, completion: Number((v.completionSum / v.count).toFixed(2)), productivity: Math.round(v.productivitySum / v.count) };
          });
        return NextResponse.json({ source: "db", data: out });
      }
    }
  } catch (e) {
    // fall back to mock
    console.warn("DB fetch failed, returning mock data", e);
  }

  const mock = generateMockData(days);
  return NextResponse.json({ source: "mock", data: mock });
}
