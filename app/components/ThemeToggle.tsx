"use client";
import React from "react";
import { FiSun, FiMoon } from "react-icons/fi";
import useLocalTheme from "./useLocalTheme";

export default function ThemeToggle() {
  const { theme, setTheme } = useLocalTheme();

  return (
    <button
      aria-label="Toggle theme"
      className="inline-flex items-center gap-2 rounded-full px-3 py-1 bg-white/60 dark:bg-white/6 backdrop-blur-md border border-black/[.06] dark:border-white/[.06] hover:scale-105 transform transition"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
    >
      {theme === "dark" ? <FiSun size={16} /> : <FiMoon size={16} />}
      <span className="text-sm font-medium">{theme === "dark" ? "Light" : "Dark"}</span>
    </button>
  );
}
