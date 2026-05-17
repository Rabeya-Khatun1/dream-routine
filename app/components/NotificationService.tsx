/**
 * NEW FILE — NotificationService
 * Optional browser notification layer.
 * Mount this once in a layout or page — it requests permission and
 * schedules a daily reminder. Does NOT interfere with any existing flow.
 */
"use client";
import { useEffect } from "react";

const REMINDER_HOUR = 9; // 9 AM local time

function scheduleReminder() {
  if (typeof window === "undefined" || !("Notification" in window)) return;
  if (Notification.permission !== "granted") return;

  const now = new Date();
  const next = new Date();
  next.setHours(REMINDER_HOUR, 0, 0, 0);
  if (next <= now) next.setDate(next.getDate() + 1);

  const delay = next.getTime() - now.getTime();
  setTimeout(() => {
    new Notification("DreamTracker AI ✨", {
      body: "Time to check in on your daily routines and log your progress!",
      icon: "/favicon.ico",
    });
    scheduleReminder(); // reschedule for next day
  }, delay);
}

export default function NotificationService() {
  useEffect(() => {
    if (typeof window === "undefined" || !("Notification" in window)) return;

    if (Notification.permission === "default") {
      Notification.requestPermission().then((perm) => {
        if (perm === "granted") scheduleReminder();
      });
    } else if (Notification.permission === "granted") {
      scheduleReminder();
    }
  }, []);

  return null; // renders nothing
}
