/**
 * /dashboard — Protected server component wrapper.
 *
 * Performs a hard server-side session check before rendering anything.
 * The actual dashboard UI is the existing Home component from app/page.tsx,
 * preserved here without any modification.
 */
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/authOptions";
import { redirect } from "next/navigation";
import DashboardClient from "./DashboardClient";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  // Hard guard — page will not render at all without a valid session
  if (!session) {
    redirect("/login");
  }

  return <DashboardClient />;
}
