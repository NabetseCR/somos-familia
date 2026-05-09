// ─── Finance Validators (Zod) ───────────────────────────────────────

import { z } from "zod";

export const createTransactionSchema = z.object({
  amount: z.number().min(0.01, "El monto debe ser mayor a 0"),
  type: z.enum(["income", "expense"]),
  category: z.enum([
    "salary", "freelance", "investment", "food", "housing",
    "transport", "education", "health", "entertainment",
    "services", "shopping", "other",
  ]),
  description: z.string().min(1, "La descripción es requerida").max(200),
  date: z.string().min(1, "La fecha es requerida"),
});

export const createBudgetSchema = z.object({
  month: z.string().min(1, "El mes es requerido"),
  category: z.enum([
    "salary", "freelance", "investment", "food", "housing",
    "transport", "education", "health", "entertainment",
    "services", "shopping", "other",
  ]),
  limit: z.number().min(0, "El límite no puede ser negativo"),
});

export const createSavingsGoalSchema = z.object({
  name: z.string().min(1, "El nombre es requerido").max(100),
  targetAmount: z.number().min(1, "La meta debe ser mayor a 0"),
  currentAmount: z.number().min(0).default(0),
  deadline: z.string().nullable().default(null),
  category: z.enum(["vacation", "emergency", "education", "housing", "other"]),
});

export type CreateTransactionFormInput = z.input<typeof createTransactionSchema>;
export type CreateBudgetFormInput = z.input<typeof createBudgetSchema>;
export type CreateSavingsGoalFormInput = z.input<typeof createSavingsGoalSchema>;
