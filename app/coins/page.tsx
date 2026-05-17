/**
 * NEW FILE — /coins page
 * Coin balance overview with transaction history and a bar chart.
 */
"use client";
import React, { useEffect, useState } from "react";
import { GiCoinsPile } from "react-icons/gi";
import { MdTrendingUp, MdTrendingDown } from "react-icons/md";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from "recharts";

interface CoinEntry {
  _id: string;
  amount: number;
  reason: string;
  createdAt: string;
}

export default function CoinsPage() {
  const [balance, setBalance] = useState<number | null>(null);
  const [history, setHistory] = useState<CoinEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/coins")
      .then((r) => r.json())
      .then((json) => {
        setBalance(json.balance ?? 0);
        setHistory(json.history || []);
      })
      .catch(() => { setBalance(0); setHistory([]); })
      .finally(() => setLoading(false));
  }, []);

  // Build chart data: last 14 days net coins
  const chartData = React.useMemo(() => {
    const map: Record<string, number> = {};
    for (const entry of history) {
      const day = entry.createdAt.slice(0, 10);
      map[day] = (map[day] || 0) + entry.amount;
    }
    return Object.keys(map)
      .sort()
      .slice(-14)
      .map((date) => ({ date: date.slice(5), coins: map[date] }));
  }, [history]);

  const earned = history.filter((e) => e.amount > 0).reduce((s, e) => s + e.amount, 0);
  const lost = history.filter((e) => e.amount < 0).reduce((s, e) => s + e.amount, 0);

  return (
    <section className="space-y-6">
      <div className="flex items-center gap-3">
        <GiCoinsPile size={28} className="text-amber-500" />
        <div>
          <h1 className="text-2xl font-bold">Coin Ledger</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">Your consistency score in coins</p>
        </div>
      </div>

      {/* Balance cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card text-center">
          <p className="text-sm text-zinc-500">Total Balance</p>
          <p className="text-4xl font-bold mt-1 text-amber-500">
            {loading ? "…" : balance}
          </p>
          <p className="text-xs text-zinc-400 mt-1">🪙 coins</p>
        </div>
        <div className="card text-center">
          <p className="text-sm text-zinc-500">Total Earned</p>
          <div className="flex items-center justify-center gap-1 mt-1">
            <MdTrendingUp className="text-emerald-500" size={20} />
            <p className="text-2xl font-bold text-emerald-500">{loading ? "…" : `+${earned}`}</p>
          </div>
        </div>
        <div className="card text-center">
          <p className="text-sm text-zinc-500">Total Lost</p>
          <div className="flex items-center justify-center gap-1 mt-1">
            <MdTrendingDown className="text-red-500" size={20} />
            <p className="text-2xl font-bold text-red-500">{loading ? "…" : lost}</p>
          </div>
        </div>
      </div>

      {/* Chart */}
      {chartData.length > 0 && (
        <div className="card">
          <h3 className="font-semibold mb-4">Daily Coin Activity (Last 14 Days)</h3>
          <div style={{ width: "100%", height: 200 }}>
            <ResponsiveContainer>
              <BarChart data={chartData} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.06} />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(v: number) => [`${v > 0 ? "+" : ""}${v} coins`, "Net"]}
                  contentStyle={{ borderRadius: 8, fontSize: 12 }}
                />
                <Bar dataKey="coins" radius={[4, 4, 0, 0]}>
                  {chartData.map((entry, i) => (
                    <Cell
                      key={i}
                      fill={entry.coins >= 0 ? "#10b981" : "#ef4444"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* History */}
      <div className="card">
        <h3 className="font-semibold mb-4">Transaction History</h3>
        {loading ? (
          <div className="space-y-2">
            {[1, 2, 3].map((i) => <div key={i} className="skeleton h-10 rounded-lg" />)}
          </div>
        ) : history.length === 0 ? (
          <div className="empty-state">
            <GiCoinsPile size={36} className="mx-auto text-zinc-300 dark:text-zinc-600" />
            <h3>No transactions yet</h3>
            <p className="text-sm text-zinc-500 mt-1">Complete routines or log your day to earn coins.</p>
          </div>
        ) : (
          <ul className="space-y-2">
            {history.map((entry) => (
              <li
                key={entry._id}
                className="flex items-center justify-between gap-4 px-3 py-2 rounded-lg bg-zinc-50 dark:bg-white/[.03]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className={`text-lg font-bold shrink-0 ${entry.amount > 0 ? "text-emerald-500" : "text-red-500"}`}>
                    {entry.amount > 0 ? "+" : ""}{entry.amount}
                  </span>
                  <span className="text-sm text-zinc-600 dark:text-zinc-400 truncate">{entry.reason}</span>
                </div>
                <span className="text-xs text-zinc-400 shrink-0">
                  {new Date(entry.createdAt).toLocaleDateString()}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
