// ─── Emergency Validators (Zod) ─────────────────────────────────────

import { z } from "zod";

export const createContactSchema = z.object({
  name: z.string().min(1, "El nombre es requerido").max(200),
  phone: z.string().min(1, "El teléfono es requerido").max(50),
  relationship: z.string().min(1, "La relación es requerida").max(100),
  isPriority: z.boolean().default(false),
  notes: z.string().max(500).default(""),
});

export const createAlertSchema = z.object({
  severity: z.enum(["low", "medium", "high", "critical"]),
  message: z.string().min(1, "El mensaje es requerido").max(500),
  latitude: z.number().nullable().default(null),
  longitude: z.number().nullable().default(null),
});

export const createSafetyItemSchema = z.object({
  name: z.string().min(1, "El nombre es requerido").max(200),
  description: z.string().max(500).default(""),
});

export type CreateContactFormInput = z.input<typeof createContactSchema>;
export type CreateAlertFormInput = z.input<typeof createAlertSchema>;
export type CreateSafetyItemFormInput = z.input<typeof createSafetyItemSchema>;
