/**
 * Root page — server-side redirect only.
 * Authenticated users → /dashboard
 * Unauthenticated users → /login
 *
 * All dashboard UI lives in app/dashboard/DashboardClient.tsx
 */
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/authOptions";
import { redirect } from "next/navigation";

export default async function RootPage() {
  const session = await getServerSession(authOptions);
  if (session) {
    redirect("/dashboard");
  } else {
    redirect("/login");
  }
}
