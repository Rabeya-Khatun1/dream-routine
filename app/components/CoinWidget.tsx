/**
 * NEW FILE — CoinWidget
 * Displays the user's current coin balance in the header/sidebar.
 * Fetches from /api/coins independently.
 */
"use client";
import React, { useEffect, useState } from "react";
import { GiCoinsPile } from "react-icons/gi";

export default function CoinWidget() {
  const [balance, setBalance] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/coins")
      .then((r) => r.json())
      .then((json) => setBalance(json.balance ?? 0))
      .catch(() => setBalance(0));
  }, []);

  return (
    <div className="inline-flex items-center gap-2 rounded-full px-3 py-1 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700/40 text-amber-700 dark:text-amber-400">
      <GiCoinsPile size={16} />
      <span className="text-sm font-semibold">
        {balance === null ? "…" : balance}
      </span>
    </div>
  );
}
