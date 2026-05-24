"use client";

/**
 * AppShell — client component that owns the nav visibility decision.
 *
 * Reads the session from the already-hydrated SessionProvider (set up by
 * next-auth/react after signIn). Because this is a client component, it
 * re-renders the moment the session state changes — no page refresh needed.
 *
 * The layout stays a pure server component; only this thin wrapper is
 * client-side, so there is no performance regression.
 */
import { useSession } from "next-auth/react";
import Header from "./Header";
import NavBar from "./NavBar";
import NotificationService from "./NotificationService";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { status } = useSession();
  const isAuthenticated = status === "authenticated";

  return (
    <>
      {isAuthenticated && <NotificationService />}
      {isAuthenticated && <Header />}
      {isAuthenticated && <NavBar />}
      <main
        className={
          isAuthenticated
            ? "flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
            : "flex-1"
        }
      >
        {children}
      </main>
    </>
  );
}
