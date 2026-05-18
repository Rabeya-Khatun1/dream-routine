/**
 * NEW FILE — DailyLog input validators (Zod)
 */
import { z } from "zod";

const TASK_STRING = z
  .string()
  .trim()
  .min(1)
  .max(300, "Task name must be 300 characters or fewer");

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export const UpsertDailyLogSchema = z.object({
  date: z
    .string()
    .regex(DATE_REGEX, "Date must be in YYYY-MM-DD format")
    .optional(),
  completedTasks: z
    .array(TASK_STRING)
    .max(100, "Cannot log more than 100 completed tasks")
    .default([]),
  missedTasks: z
    .array(TASK_STRING)
    .max(100, "Cannot log more than 100 missed tasks")
    .default([]),
  timeSpent: z
    .number()
    .int()
    .min(0)
    .max(1440, "Time spent cannot exceed 1440 minutes (24h)")
    .default(0),
  failureNote: z.string().trim().max(1000).optional(),
});

export type UpsertDailyLogInput = z.infer<typeof UpsertDailyLogSchema>;
