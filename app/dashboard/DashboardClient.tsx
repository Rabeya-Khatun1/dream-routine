"use client";
import React, { useEffect, useState, useCallback } from "react";
import DashboardCharts, { computeMetrics } from "../components/DashboardCharts";
import MotivationBanner from "../components/MotivationBanner";
import { MdOutlineChecklist, MdCheckCircle, MdRadioButtonUnchecked, MdDelete, MdTrendingUp } from "react-icons/md";
import Swal from "sweetalert2";

interface Routine {
  _id: string;
  title: string;
  completed: boolean;
}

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

export default function DashboardClient() {
  const [data, setData] = useState<any[] | null>(null);
  const [loadingCharts, setLoadingCharts] = useState(true);
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [loadingRoutines, setLoadingRoutines] = useState(true);
  const [toggling, setToggling] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    fetch(`/api/dashboard/data?days=30`)
      .then((r) => r.json())
      .then((json) => {
        if (!mounted) return;
        setData(json.data || null);
      })
      .catch(() => setData(null))
      .finally(() => mounted && setLoadingCharts(false));
    return () => { mounted = false };
  }, []);

  const fetchRoutines = useCallback(async () => {
    try {
      const res = await fetch("/api/routines");
      const json = await res.json();
      setRoutines(json.data || []);
    } catch {
      setRoutines([]);
    } finally {
      setLoadingRoutines(false);
    }
  }, []);

  useEffect(() => {
    fetchRoutines();
  }, [fetchRoutines]);

  async function handleToggle(routine: Routine) {
    setToggling(routine._id);
    const newCompleted = !routine.completed;
    try {
      const res = await fetch(`/api/routines/${routine._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: newCompleted }),
      });
      if (!res.ok) throw new Error("Failed");

      setRoutines((prev) =>
        prev.map((r) => (r._id === routine._id ? { ...r, completed: newCompleted } : r))
      );

      const coinMsg = newCompleted ? "+1 coin earned 🪙" : "-1 coin deducted";
      Swal.fire({
        toast: true,
        position: "bottom-end",
        icon: newCompleted ? "success" : "warning",
        title: coinMsg,
        showConfirmButton: false,
        timer: 2000,
      });
    } catch {
      Swal.fire({ icon: "error", title: "Failed to update routine" });
    } finally {
      setToggling(null);
    }
  }

  async function handleDelete(id: string, routineTitle: string) {
    const result = await Swal.fire({
      title: "Delete routine?",
      text: `"${routineTitle}" will be removed.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      confirmButtonText: "Delete",
    });
    if (!result.isConfirmed) return;

    try {
      await fetch(`/api/routines/${id}`, { method: "DELETE" });
      await fetchRoutines();
    } catch {
      Swal.fire({ icon: "error", title: "Failed to delete" });
    }
  }

  function handleImproveRoutine() {
    Swal.fire({
      title: "Ready to level up? 🚀",
      text: "Complete your remaining routines to unlock more coins and build a rock-solid habit streak!",
      icon: "info",
      confirmButtonText: "Let's Do It!",
      confirmButtonColor: "#6366f1",
    });
  }

  const data30 = data || [];
  const data7 = data30.length ? data30.slice(-7) : [];
  const metrics7 = computeMetrics(data7 as any[]);
  const metrics30 = computeMetrics(data30 as any[]);

  const completedRoutines = routines.filter((r) => r.completed);
  const pendingRoutines = routines.filter((r) => !r.completed);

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

      <div className="flex flex-col lg:flex-row justify-between items-start gap-6 w-full">
        <div className="w-full lg:w-[48%] flex flex-col gap-4 shrink-0">
          <div className="card space-y-3 h-full">
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-2">
              <div className="flex items-center gap-2">
                <MdOutlineChecklist className="text-indigo-500" size={18} />
                <h4 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">Today's Routines</h4>
              </div>
              <span className="text-xs bg-zinc-100 dark:bg-white/10 px-2 py-0.5 rounded-full text-zinc-500">
                {completedRoutines.length}/{routines.length}
              </span>
            </div>

            {loadingRoutines ? (
              <div className="space-y-2 py-2">
                {[1, 2, 3].map((i) => <div key={i} className="h-8 bg-zinc-100 dark:bg-white/5 rounded animate-pulse" />)}
              </div>
            ) : routines.length === 0 ? (
              <div className="text-center py-4 text-xs text-zinc-400">
                No routines set for today.
              </div>
            ) : (
              <div className="space-y-1.5 max-h-[240px] overflow-y-auto pr-1">
                {[...pendingRoutines, ...completedRoutines].map((routine) => (
                  <div
                    key={routine._id}
                    className={`flex items-center justify-between p-2 rounded-lg bg-zinc-50 dark:bg-white/5 hover:bg-zinc-100 dark:hover:bg-white/10 transition-all ${
                      routine.completed ? "opacity-50" : ""
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <button
                        onClick={() => handleToggle(routine)}
                        disabled={toggling === routine._id}
                        className="shrink-0 text-xl transition-colors focus:outline-none"
                      >
                        {routine.completed ? (
                          <MdCheckCircle className="text-emerald-500" />
                        ) : (
                          <MdRadioButtonUnchecked className="text-zinc-400 dark:text-zinc-500 hover:text-indigo-500" />
                        )}
                      </button>
                      <p className={`text-sm font-medium truncate ${routine.completed ? "line-through text-zinc-500" : "text-zinc-800 dark:text-zinc-200"}`}>
                        {routine.title}
                      </p>
                    </div>

                    <button
                      onClick={() => handleDelete(routine._id, routine.title)}
                      className="text-zinc-400 hover:text-red-500 p-1 rounded transition-colors"
                      title="Delete"
                    >
                      <MdDelete size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={handleImproveRoutine}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] text-white text-sm font-semibold shadow-md transition-all duration-200 mt-auto"
          >
            <MdTrendingUp size={18} />
            Earn Coins, Improve Your Daily Routine
          </button>
        </div>

        <div className="w-full lg:w-[48%] flex flex-col justify-between space-y-4">
          <div className="w-full">
            <DashboardCharts days={30} data={data30} />
          </div>

          <div className="card w-full">
            <h4 className="text-sm text-zinc-500">Streaks</h4>
            <div className="mt-3 text-xl font-semibold">
              {metrics7.completionRate >= 65 ? `${Math.round(metrics7.completionRate / 10)} days` : `-- days`}
            </div>
            <div className="w-full bg-zinc-100 dark:bg-white/6 rounded-full h-2 mt-3 overflow-hidden">
              <div className="h-2 bg-linear-to-r from-green-400 to-emerald-500" style={{ width: `${metrics7.completionRate}%` }} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
