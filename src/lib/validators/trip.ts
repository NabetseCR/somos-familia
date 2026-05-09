// ─── Trip Validators (Zod) ──────────────────────────────────────────

import { z } from "zod";

export const createTripSchema = z.object({
  destination: z.string().min(1, "El destino es requerido").max(200),
  description: z.string().max(1000).default(""),
  startDate: z.string().min(1, "La fecha de inicio es requerida"),
  endDate: z.string().min(1, "La fecha de fin es requerida"),
  budget: z.number().min(0, "El presupuesto no puede ser negativo").default(0),
});

export const createActivitySchema = z.object({
  title: z.string().min(1, "El título es requerido").max(200),
  description: z.string().max(500).default(""),
  time: z.string().nullable().default(null),
  location: z.string().nullable().default(null),
  category: z.enum(["transport", "food", "lodging", "activity", "sightseeing", "other"]),
});

export const createPackingItemSchema = z.object({
  name: z.string().min(1, "El nombre es requerido").max(200),
  quantity: z.number().min(1).default(1),
  category: z.enum(["clothing", "toiletries", "electronics", "documents", "medications", "kids", "other"]),
  assignedTo: z.string().nullable().default(null),
});

export type CreateTripFormInput = z.input<typeof createTripSchema>;
export type CreateActivityFormInput = z.input<typeof createActivitySchema>;
export type CreatePackingItemFormInput = z.input<typeof createPackingItemSchema>;
