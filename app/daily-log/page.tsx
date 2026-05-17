/**
 * NEW FILE — /daily-log page
 * Daily check-in: log completed/missed tasks, time spent, failure note.
 */
"use client";
import React, { useEffect, useState, useCallback } from "react";
import { MdOutlineCalendarToday, MdSave, MdAdd, MdClose } from "react-icons/md";
import Swal from "sweetalert2";

interface DailyLog {
  date: string;
  completedTasks: string[];
  missedTasks: string[];
  timeSpent: number;
  failureNote?: string;
  coinDelta: number;
}

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

export default function DailyLogPage() {
  const [date, setDate] = useState(todayStr());
  const [log, setLog] = useState<DailyLog | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Editable state
  const [completedTasks, setCompletedTasks] = useState<string[]>([]);
  const [missedTasks, setMissedTasks] = useState<string[]>([]);
  const [timeSpent, setTimeSpent] = useState(0);
  const [failureNote, setFailureNote] = useState("");
  const [newCompleted, setNewCompleted] = useState("");
  const [newMissed, setNewMissed] = useState("");

  const fetchLog = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/daily-log?date=${date}`);
      const json = await res.json();
      const data: DailyLog | null = json.data;
      setLog(data);
      if (data) {
        setCompletedTasks(data.completedTasks || []);
        setMissedTasks(data.missedTasks || []);
        setTimeSpent(data.timeSpent || 0);
        setFailureNote(data.failureNote || "");
      } else {
        setCompletedTasks([]);
        setMissedTasks([]);
        setTimeSpent(0);
        setFailureNote("");
      }
    } catch {
      setLog(null);
    } finally {
      setLoading(false);
    }
  }, [date]);

  useEffect(() => { fetchLog(); }, [fetchLog]);

  function addTask(type: "completed" | "missed") {
    if (type === "completed") {
      if (!newCompleted.trim()) return;
      setCompletedTasks((prev) => [...prev, newCompleted.trim()]);
      setNewCompleted("");
    } else {
      if (!newMissed.trim()) return;
      setMissedTasks((prev) => [...prev, newMissed.trim()]);
      setNewMissed("");
    }
  }

  function removeTask(type: "completed" | "missed", index: number) {
    if (type === "completed") {
      setCompletedTasks((prev) => prev.filter((_, i) => i !== index));
    } else {
      setMissedTasks((prev) => prev.filter((_, i) => i !== index));
    }
  }

  async function handleSave() {
    setSaving(true);
    try {
      const res = await fetch("/api/daily-log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date,
          completedTasks,
          missedTasks,
          timeSpent: Number(timeSpent),
          failureNote: failureNote.trim() || undefined,
        }),
      });
      if (!res.ok) throw new Error("Failed");
      const json = await res.json();
      setLog(json.data);
      Swal.fire({
        toast: true,
        position: "bottom-end",
        icon: "success",
        title: "Log saved!",
        showConfirmButton: false,
        timer: 2000,
      });
    } catch {
      Swal.fire({ icon: "error", title: "Failed to save log" });
    } finally {
      setSaving(false);
    }
  }

  const coinDelta = completedTasks.length - missedTasks.length;

  return (
    <section className="space-y-6">
      <div className="flex items-center gap-3">
        <MdOutlineCalendarToday size={28} className="text-indigo-500" />
        <div>
          <h1 className="text-2xl font-bold">Daily Log</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">Track what you did and what you missed</p>
        </div>
      </div>

      {/* Date picker */}
      <div className="card flex items-center gap-4">
        <label className="text-sm font-medium shrink-0">Log Date</label>
        <input
          type="date"
          className="input-field"
          value={date}
          max={todayStr()}
          onChange={(e) => setDate(e.target.value)}
        />
        {log && (
          <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
            ✓ Log exists
          </span>
        )}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => <div key={i} className="card skeleton h-32" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Completed tasks */}
          <div className="card space-y-3">
            <h2 className="font-semibold text-emerald-600 dark:text-emerald-400">✅ Completed Tasks</h2>
            <div className="flex gap-2">
              <input
                className="input-field flex-1"
                placeholder="Add completed task…"
                value={newCompleted}
                onChange={(e) => setNewCompleted(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addTask("completed")}
              />
              <button onClick={() => addTask("completed")} className="btn-secondary p-2">
                <MdAdd size={18} />
              </button>
            </div>
            <ul className="space-y-2">
              {completedTasks.map((task, i) => (
                <li key={i} className="flex items-center gap-2 text-sm bg-emerald-50 dark:bg-emerald-900/20 rounded-lg px-3 py-2">
                  <span className="flex-1">✓ {task}</span>
                  <button onClick={() => removeTask("completed", i)} className="text-zinc-400 hover:text-red-500">
                    <MdClose size={14} />
                  </button>
                </li>
              ))}
              {completedTasks.length === 0 && (
                <li className="text-sm text-zinc-400 text-center py-2">None yet</li>
              )}
            </ul>
          </div>

          {/* Missed tasks */}
          <div className="card space-y-3">
            <h2 className="font-semibold text-red-500 dark:text-red-400">❌ Missed Tasks</h2>
            <div className="flex gap-2">
              <input
                className="input-field flex-1"
                placeholder="Add missed task…"
                value={newMissed}
                onChange={(e) => setNewMissed(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addTask("missed")}
              />
              <button onClick={() => addTask("missed")} className="btn-secondary p-2">
                <MdAdd size={18} />
              </button>
            </div>
            <ul className="space-y-2">
              {missedTasks.map((task, i) => (
                <li key={i} className="flex items-center gap-2 text-sm bg-red-50 dark:bg-red-900/20 rounded-lg px-3 py-2">
                  <span className="flex-1">✗ {task}</span>
                  <button onClick={() => removeTask("missed", i)} className="text-zinc-400 hover:text-red-500">
                    <MdClose size={14} />
                  </button>
                </li>
              ))}
              {missedTasks.length === 0 && (
                <li className="text-sm text-zinc-400 text-center py-2">None yet</li>
              )}
            </ul>
          </div>
        </div>
      )}

      {/* Time + note */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card space-y-2">
          <label className="block text-sm font-medium">⏱ Time Spent (minutes)</label>
          <input
            type="number"
            min="0"
            className="input-field w-full"
            value={timeSpent}
            onChange={(e) => setTimeSpent(Number(e.target.value))}
          />
        </div>
        <div className="card space-y-2">
          <label className="block text-sm font-medium">📝 Failure Note (optional)</label>
          <textarea
            className="input-field w-full resize-none"
            rows={2}
            placeholder="What got in the way today?"
            value={failureNote}
            onChange={(e) => setFailureNote(e.target.value)}
          />
        </div>
      </div>

      {/* Coin preview + save */}
      <div className="card flex items-center justify-between gap-4">
        <div>
          <p className="text-sm text-zinc-500">Coin impact today</p>
          <p className={`text-2xl font-bold ${coinDelta >= 0 ? "text-emerald-500" : "text-red-500"}`}>
            {coinDelta >= 0 ? "+" : ""}{coinDelta} 🪙
          </p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="btn-primary flex items-center gap-2"
        >
          <MdSave size={18} />
          {saving ? "Saving…" : "Save Log"}
        </button>
      </div>
    </section>
  );
}
