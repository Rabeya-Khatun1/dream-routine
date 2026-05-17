/**
 * NEW FILE — /routines page
 * Routine tracker with completion toggle, duration, and coin feedback.
 */
"use client";
import React, { useEffect, useState, useCallback } from "react";
import { MdOutlineChecklist, MdAdd, MdDelete, MdTimer, MdCheckCircle, MdRadioButtonUnchecked } from "react-icons/md";
import Swal from "sweetalert2";

interface Routine {
  _id: string;
  title: string;
  description?: string;
  duration?: number;
  completed: boolean;
  dreamId?: string;
  createdAt: string;
}

export default function RoutinesPage() {
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [toggling, setToggling] = useState<string | null>(null);

  // Form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [duration, setDuration] = useState("");

  const fetchRoutines = useCallback(async () => {
    try {
      const res = await fetch("/api/routines");
      const json = await res.json();
      setRoutines(json.data || []);
    } catch {
      setRoutines([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchRoutines(); }, [fetchRoutines]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/routines", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          duration: duration ? Number(duration) : undefined,
        }),
      });
      if (!res.ok) throw new Error("Failed");
      setTitle(""); setDescription(""); setDuration("");
      await fetchRoutines();
    } catch {
      Swal.fire({ icon: "error", title: "Failed to add routine" });
    } finally {
      setSubmitting(false);
    }
  }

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

      // Optimistic update
      setRoutines((prev) =>
        prev.map((r) => (r._id === routine._id ? { ...r, completed: newCompleted } : r))
      );

      // Coin feedback toast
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
      title: "Delete this routine?",
      text: `"${routineTitle}" will be removed.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      confirmButtonText: "Delete",
    });
    if (!result.isConfirmed) return;
    await fetch(`/api/routines/${id}`, { method: "DELETE" });
    await fetchRoutines();
  }

  const completed = routines.filter((r) => r.completed);
  const pending = routines.filter((r) => !r.completed);

  return (
    <section className="space-y-6">
      <div className="flex items-center gap-3">
        <MdOutlineChecklist size={28} className="text-indigo-500" />
        <div>
          <h1 className="text-2xl font-bold">Daily Routines</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            {completed.length}/{routines.length} completed today
          </p>
        </div>
      </div>

      {/* Progress bar */}
      {routines.length > 0 && (
        <div className="card">
          <div className="flex justify-between text-sm mb-2">
            <span className="font-medium">Today's Progress</span>
            <span className="text-zinc-500">{Math.round((completed.length / routines.length) * 100)}%</span>
          </div>
          <div className="w-full bg-zinc-100 dark:bg-white/6 rounded-full h-3 overflow-hidden">
            <div
              className="h-3 bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-500"
              style={{ width: `${(completed.length / routines.length) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Create form */}
      <form onSubmit={handleCreate} className="card space-y-4">
        <h2 className="font-semibold text-lg">Add a Routine</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium mb-1">Task Title *</label>
            <input
              className="input-field w-full"
              placeholder="e.g. Morning meditation"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              <MdTimer className="inline mr-1" />Duration (min)
            </label>
            <input
              type="number"
              min="1"
              className="input-field w-full"
              placeholder="30"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
            />
          </div>
          <div className="sm:col-span-3">
            <label className="block text-sm font-medium mb-1">Notes</label>
            <input
              className="input-field w-full"
              placeholder="Optional notes"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={submitting || !title.trim()}
          className="btn-primary flex items-center gap-2"
        >
          <MdAdd size={18} />
          {submitting ? "Adding…" : "Add Routine"}
        </button>
      </form>

      {/* Routine list */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => <div key={i} className="card skeleton h-16" />)}
        </div>
      ) : routines.length === 0 ? (
        <div className="card empty-state">
          <MdOutlineChecklist size={40} className="mx-auto text-zinc-300 dark:text-zinc-600" />
          <h3>No routines yet</h3>
          <p className="text-sm text-zinc-500 mt-1">Add your first routine above.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {[...pending, ...completed].map((routine) => (
            <div
              key={routine._id}
              className={`card transition-default flex items-center gap-4 ${
                routine.completed ? "opacity-60" : ""
              }`}
            >
              <button
                onClick={() => handleToggle(routine)}
                disabled={toggling === routine._id}
                className="shrink-0 text-2xl transition-colors"
                aria-label={routine.completed ? "Mark incomplete" : "Mark complete"}
              >
                {routine.completed ? (
                  <MdCheckCircle className="text-emerald-500" />
                ) : (
                  <MdRadioButtonUnchecked className="text-zinc-300 dark:text-zinc-600 hover:text-indigo-400" />
                )}
              </button>
              <div className="flex-1 min-w-0">
                <p className={`font-medium truncate ${routine.completed ? "line-through text-zinc-400" : ""}`}>
                  {routine.title}
                </p>
                {(routine.description || routine.duration) && (
                  <p className="text-xs text-zinc-400 mt-0.5">
                    {routine.duration && <span><MdTimer className="inline mr-0.5" />{routine.duration} min</span>}
                    {routine.duration && routine.description && " · "}
                    {routine.description}
                  </p>
                )}
              </div>
              <button
                onClick={() => handleDelete(routine._id, routine.title)}
                className="shrink-0 p-2 rounded-lg text-zinc-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                title="Delete"
              >
                <MdDelete size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
