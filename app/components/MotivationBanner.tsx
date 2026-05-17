/**
 * NEW FILE — MotivationBanner
 * Fetches and displays the daily motivational message from /api/motivation.
 * Replaces the static hardcoded quote in page.tsx (used alongside it, not replacing).
 */
"use client";
import React, { useEffect, useState } from "react";
import { MdAutoAwesome } from "react-icons/md";

export default function MotivationBanner() {
  const [message, setMessage] = useState<string | null>(null);
  const [context, setContext] = useState<string>("general");

  useEffect(() => {
    fetch("/api/motivation")
      .then((r) => r.json())
      .then((json) => {
        setMessage(json.message || null);
        setContext(json.context || "general");
      })
      .catch(() => setMessage(null));
  }, []);

  if (!message) return null;

  const colorMap: Record<string, string> = {
    "high-performance": "from-emerald-500/10 to-teal-500/10 border-emerald-300/30 dark:border-emerald-700/30",
    moderate: "from-indigo-500/10 to-purple-500/10 border-indigo-300/30 dark:border-indigo-700/30",
    struggling: "from-orange-500/10 to-amber-500/10 border-orange-300/30 dark:border-orange-700/30",
    general: "from-zinc-100/60 to-zinc-50/60 border-zinc-200/40 dark:border-zinc-700/30",
    fallback: "from-zinc-100/60 to-zinc-50/60 border-zinc-200/40 dark:border-zinc-700/30",
  };

  const gradient = colorMap[context] || colorMap.general;

  return (
    <div
      className={`flex items-start gap-3 rounded-xl border bg-gradient-to-r ${gradient} px-4 py-3 backdrop-blur-sm`}
    >
      <MdAutoAwesome size={18} className="mt-0.5 shrink-0 text-indigo-500" />
      <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">{message}</p>
    </div>
  );
}
