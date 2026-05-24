/**
 * NEW FILE — NavBar
 * Client-side navigation between the main sections of the app.
 * Rendered inside the existing layout without modifying it.
 */
"use client";
import React from "react";
import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { GiDreamCatcher, GiCoinsPile } from "react-icons/gi";
import { MdOutlineChecklist, MdOutlineDashboard, MdOutlineCalendarToday } from "react-icons/md";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: MdOutlineDashboard },
  { href: "/dreams", label: "Dreams", icon: GiDreamCatcher },
  { href: "/routines", label: "Routines", icon: MdOutlineChecklist },
  { href: "/daily-log", label: "Daily Log", icon: MdOutlineCalendarToday },
  { href: "/coins", label: "Coins", icon: GiCoinsPile },
];

export default function NavBar() {
  const pathname = usePathname();
  const { data: session } = useSession();

  return (
    <nav className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6">
      <div className="flex items-center gap-1 overflow-x-auto scrollbar-hide bg-white/40 dark:bg-white/[0.04] border border-black/[.06] dark:border-white/[.06] rounded-xl p-1 backdrop-blur-md">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all duration-200 ${
                active
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-zinc-600 dark:text-zinc-400 hover:bg-black/[.04] dark:hover:bg-white/[.06]"
              }`}
            >
              <Icon size={16} />
              {label}
            </Link>
          );
        })}
        {session?.user && (
  <div className="flex items-center gap-3 ml-3">
    <img
      src={`https://ui-avatars.com/api/?name=${session.user.name}`}
      className="w-8 h-8 rounded-full"
    />
    <button onClick={() => signOut()} className="text-sm">
      Logout
    </button>
  </div>
)}
      </div>
    </nav>
  );
}
