/**
 * NEW FILE — Dream input validators (Zod)
 */
import { z } from "zod";

export const CreateDreamSchema = z.object({
  title: z
    .string({ required_error: "Title is required" })
    .trim()
    .min(1, "Title cannot be empty")
    .max(200, "Title must be 200 characters or fewer"),
  description: z.string().trim().max(1000).optional(),
  priority: z.enum(["low", "medium", "high"]).default("medium"),
  deadline: z
    .string()
    .optional()
    .refine(
      (v) => !v || !isNaN(Date.parse(v)),
      "Deadline must be a valid date string"
    ),
});

export const UpdateDreamSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  description: z.string().trim().max(1000).optional(),
  priority: z.enum(["low", "medium", "high"]).optional(),
  deadline: z
    .string()
    .optional()
    .refine(
      (v) => !v || !isNaN(Date.parse(v)),
      "Deadline must be a valid date string"
    ),
  aiPlanId: z.string().optional(),
});

export type CreateDreamInput = z.infer<typeof CreateDreamSchema>;
export type UpdateDreamInput = z.infer<typeof UpdateDreamSchema>;
