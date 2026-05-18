/**
 * NEW FILE — Routine input validators (Zod)
 */
import { z } from "zod";

export const CreateRoutineSchema = z.object({
  title: z
    .string({ required_error: "Title is required" })
    .trim()
    .min(1, "Title cannot be empty")
    .max(200, "Title must be 200 characters or fewer"),
  description: z.string().trim().max(500).optional(),
  duration: z
    .number()
    .int()
    .min(1, "Duration must be at least 1 minute")
    .max(1440, "Duration cannot exceed 1440 minutes (24h)")
    .optional(),
  dreamId: z.string().optional(),
});

export const UpdateRoutineSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  description: z.string().trim().max(500).optional(),
  duration: z.number().int().min(1).max(1440).optional(),
  completed: z.boolean().optional(),
  dreamId: z.string().optional(),
});

export type CreateRoutineInput = z.infer<typeof CreateRoutineSchema>;
export type UpdateRoutineInput = z.infer<typeof UpdateRoutineSchema>;
