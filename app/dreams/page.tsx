/**
 * NEW FILE — /dreams page
 * Full Dream management: list, create, delete, generate AI plan.
 */
"use client";
import React, { useEffect, useState, useCallback } from "react";
import { GiDreamCatcher } from "react-icons/gi";
import { MdAdd, MdDelete, MdAutoAwesome, MdOutlineFlag, MdOutlineCalendarToday } from "react-icons/md";
import Swal from "sweetalert2";

type Priority = "low" | "medium" | "high";

interface Dream {
  _id: string;
  title: string;
  description?: string;
  priority?: Priority;
  deadline?: string;
  aiPlanId?: string;
  createdAt: string;
}

interface AIPlan {
  dailyRoutine: string[];
  weeklyGoals: string[];
  monthlyMilestones: string[];
}

const PRIORITY_COLORS: Record<Priority, string> = {
  low: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400",
  medium: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  high: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
};

export default function DreamsPage() {
  const [dreams, setDreams] = useState<Dream[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [generatingPlan, setGeneratingPlan] = useState<string | null>(null);
  const [activePlan, setActivePlan] = useState<{ dreamTitle: string; plan: AIPlan } | null>(null);

  // Form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [deadline, setDeadline] = useState("");

  const fetchDreams = useCallback(async () => {
    try {
      const res = await fetch("/api/dreams");
      const json = await res.json();
      setDreams(json.data || []);
    } catch {
      setDreams([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchDreams(); }, [fetchDreams]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/dreams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, priority, deadline: deadline || undefined }),
      });
      if (!res.ok) throw new Error("Failed");
      setTitle(""); setDescription(""); setPriority("medium"); setDeadline("");
      await fetchDreams();
      Swal.fire({ icon: "success", title: "Dream added!", timer: 1500, showConfirmButton: false });
    } catch {
      Swal.fire({ icon: "error", title: "Failed to add dream" });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string, dreamTitle: string) {
    const result = await Swal.fire({
      title: "Delete this dream?",
      text: `"${dreamTitle}" will be permanently removed.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      confirmButtonText: "Delete",
    });
    if (!result.isConfirmed) return;
    await fetch(`/api/dreams/${id}`, { method: "DELETE" });
    await fetchDreams();
  }

  async function handleGeneratePlan(dream: Dream) {
    setGeneratingPlan(dream._id);
    try {
      const res = await fetch("/api/ai-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dreamId: dream._id, dreamTitle: dream.title }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed");
      setActivePlan({ dreamTitle: dream.title, plan: json.data });
      await fetchDreams();
    } catch {
      Swal.fire({ icon: "error", title: "Could not generate plan" });
    } finally {
      setGeneratingPlan(null);
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex items-center gap-3">
        <GiDreamCatcher size={28} className="text-indigo-500" />
        <div>
          <h1 className="text-2xl font-bold">My Dreams</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">Define what you want to achieve</p>
        </div>
      </div>

      {/* Create form */}
      <form onSubmit={handleCreate} className="card space-y-4">
        <h2 className="font-semibold text-lg">Add a New Dream</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium mb-1">Dream Title *</label>
            <input
              className="input-field w-full"
              placeholder="e.g. Become a software engineer"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium mb-1">Description</label>
            <textarea
              className="input-field w-full resize-none"
              rows={2}
              placeholder="Why does this dream matter to you?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              <MdOutlineFlag className="inline mr-1" />Priority
            </label>
            <select
              className="input-field w-full"
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              <MdOutlineCalendarToday className="inline mr-1" />Deadline
            </label>
            <input
              type="date"
              className="input-field w-full"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={submitting || !title.trim()}
          className="btn-primary flex items-center gap-2"
        >
          <MdAdd size={18} />
          {submitting ? "Adding…" : "Add Dream"}
        </button>
      </form>

      {/* Dreams list */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card skeleton h-20" />
          ))}
        </div>
      ) : dreams.length === 0 ? (
        <div className="card empty-state">
          <GiDreamCatcher size={40} className="mx-auto text-zinc-300 dark:text-zinc-600" />
          <h3>No dreams yet</h3>
          <p className="text-sm text-zinc-500 mt-1">Add your first dream above to get started.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {dreams.map((dream) => (
            <div key={dream._id} className="card transition-default hover:shadow-md">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold truncate">{dream.title}</h3>
                    {dream.priority && (
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${PRIORITY_COLORS[dream.priority]}`}>
                        {dream.priority}
                      </span>
                    )}
                    {dream.aiPlanId && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 font-medium">
                        AI Plan ✓
                      </span>
                    )}
                  </div>
                  {dream.description && (
                    <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1 line-clamp-2">{dream.description}</p>
                  )}
                  {dream.deadline && (
                    <p className="text-xs text-zinc-400 mt-1">
                      <MdOutlineCalendarToday className="inline mr-1" />
                      Deadline: {new Date(dream.deadline).toLocaleDateString()}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleGeneratePlan(dream)}
                    disabled={generatingPlan === dream._id}
                    className="btn-secondary flex items-center gap-1 text-xs"
                    title="Generate AI Plan"
                  >
                    <MdAutoAwesome size={14} />
                    {generatingPlan === dream._id ? "Generating…" : "AI Plan"}
                  </button>
                  <button
                    onClick={() => handleDelete(dream._id, dream.title)}
                    className="p-2 rounded-lg text-zinc-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                    title="Delete dream"
                  >
                    <MdDelete size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* AI Plan Modal */}
      {activePlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl max-w-lg w-full max-h-[80vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MdAutoAwesome size={20} className="text-indigo-500" />
                <h2 className="font-bold text-lg">AI Plan</h2>
              </div>
              <button
                onClick={() => setActivePlan(null)}
                className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 text-xl font-bold"
              >
                ×
              </button>
            </div>
            <p className="text-sm text-zinc-500">For: <span className="font-medium text-zinc-700 dark:text-zinc-300">{activePlan.dreamTitle}</span></p>

            <PlanSection title="📅 Daily Routine" items={activePlan.plan.dailyRoutine} color="indigo" />
            <PlanSection title="🎯 Weekly Goals" items={activePlan.plan.weeklyGoals} color="purple" />
            <PlanSection title="🏆 Monthly Milestones" items={activePlan.plan.monthlyMilestones} color="emerald" />

            <button onClick={() => setActivePlan(null)} className="btn-primary w-full">
              Got it!
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

function PlanSection({ title, items, color }: { title: string; items: string[]; color: string }) {
  const colorMap: Record<string, string> = {
    indigo: "bg-indigo-50 dark:bg-indigo-900/20 border-indigo-200 dark:border-indigo-700/30",
    purple: "bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-700/30",
    emerald: "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-700/30",
  };
  return (
    <div className={`rounded-xl border p-4 ${colorMap[color] || colorMap.indigo}`}>
      <h3 className="font-semibold mb-3">{title}</h3>
      <ul className="space-y-2">
        {items.map((item, i) => (
          <li key={i} className="flex items-start gap-2 text-sm">
            <span className="mt-0.5 shrink-0 w-5 h-5 rounded-full bg-white dark:bg-zinc-800 border flex items-center justify-center text-xs font-bold">
              {i + 1}
            </span>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
