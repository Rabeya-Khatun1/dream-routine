"use client";
import React from "react";
import ThemeToggle from "./ThemeToggle";
import CoinWidget from "./CoinWidget";
import { GiNightSleep } from "react-icons/gi";

export default function Header() {
  return (
    <header className="w-full py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white/40 dark:bg-white/6 rounded-full px-3 py-2 backdrop-blur-md border border-black/[.04] dark:border-white/[.04]">
            <GiNightSleep size={20} className="text-indigo-600" />
            <div className="flex flex-col leading-tight">
              <span className="font-semibold">DreamTracker AI</span>
              <span className="text-xs text-zinc-600 dark:text-zinc-400">Dream, track, improve</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <CoinWidget />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
