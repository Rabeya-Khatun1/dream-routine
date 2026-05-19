"use client";
import React, { useEffect, useState } from "react";
import DashboardCharts, { computeMetrics } from "./components/DashboardCharts";
import MotivationBanner from "./components/MotivationBanner";

function StatCard({ title, value, hint }: { title: string; value: string; hint?: string }) {
  return (
    <div className="card transition-default">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm text-zinc-500 dark:text-zinc-400">{title}</div>
          <div className="text-2xl font-semibold mt-1">{value}</div>
        </div>
        <div className="text-sm text-zinc-400">{hint}</div>
      </div>
    </div>
  );
}

export default function Home() {
  const [data, setData] = useState<any[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    fetch(`/api/dashboard/data?days=30`)
      .then((r) => r.json())
      .then((json) => {
        if (!mounted) return;
        setData(json.data || null);
      })
      .catch(() => setData(null))
      .finally(() => mounted && setLoading(false));
    return () => { mounted = false };
  }, []);

  const data30 = data || [];
  const data7 = data30.length ? data30.slice(-7) : [];
  const metrics7 = computeMetrics(data7 as any[]);
  const metrics30 = computeMetrics(data30 as any[]);

  return (
    <section className="space-y-6">
      <MotivationBanner />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard title="Completion Rate" value={`${metrics7.completionRate}%`} hint="Last 7 days" />
        <StatCard title="Productivity Score" value={`${metrics30.productivityScore}`} hint="30-day average" />
        <div className="card flex items-center justify-center">
          <div className="text-center">
            <div className="text-sm text-zinc-500 dark:text-zinc-400">Motivation</div>
            <div className="mt-2 font-medium">"Start where you are. Use what you have."</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <DashboardCharts  days={30} data={data30}/>
        </div>

        <aside className="space-y-4">
          <div className="card">
            <h4 className="text-sm text-zinc-500">Streaks</h4>
            <div className="mt-3 text-xl font-semibold">{metrics7.completionRate >= 65 ? `${Math.round(metrics7.completionRate / 10)} days` : `-- days`}</div>
            <div className="w-full bg-zinc-100 dark:bg-white/6 rounded-full h-2 mt-3 overflow-hidden">
              <div className="h-2 bg-gradient-to-r from-green-400 to-emerald-500" style={{ width: `${metrics7.completionRate}%` }} />
            </div>
          </div>

          <div className="card empty-state">
            <div className="text-zinc-500">No coin history yet</div>
            <div className="mt-3">
              <button className="px-4 py-2 rounded-md bg-indigo-600 text-white">Earn your first coin</button>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
