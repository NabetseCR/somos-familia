// ─── Project Validators (Zod) ───────────────────────────────────────

import { z } from "zod";

export const createProjectSchema = z.object({
  name: z.string().min(1, "El nombre es requerido").max(100),
  description: z.string().max(500).default(""),
  deadline: z.string().nullable().default(null),
});

export const createTaskSchema = z.object({
  title: z.string().min(1, "El título es requerido").max(200),
  description: z.string().max(500).default(""),
  assigneeId: z.string().nullable().default(null),
  dueDate: z.string().nullable().default(null),
});

export const updateTaskSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  status: z.enum(["pending", "in-progress", "completed"]).optional(),
  assigneeId: z.string().nullable().optional(),
  dueDate: z.string().nullable().optional(),
  completedAt: z.string().nullable().optional(),
});

export type CreateProjectFormInput = z.input<typeof createProjectSchema>;
export type CreateTaskFormInput = z.input<typeof createTaskSchema>;
export type UpdateTaskFormInput = z.input<typeof updateTaskSchema>;
