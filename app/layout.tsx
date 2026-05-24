import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Providers from "./provider";
import AppShell from "./components/AppShell";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "DreamTracker AI",
  description: "Premium habit & routine tracker",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-linear-to-b from-white to-zinc-50 dark:from-[#06121a] dark:to-[#000000] transition-colors duration-500">
        {/*
          Providers wraps everything with SessionProvider.
          AppShell is a client component — it reads useSession() which is
          instantly updated by SessionProvider after signIn(), so Header and
          NavBar appear without any page refresh.
        */}
        <Providers>
          <AppShell>{children}</AppShell>
        </Providers>
      </body>
    </html>
  );
}
