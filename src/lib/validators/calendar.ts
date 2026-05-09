// ─── Calendar Validators (Zod) ──────────────────────────────────────

import { z } from "zod";

export const createEventSchema = z.object({
  title: z
    .string()
    .min(1, "El título es requerido")
    .max(100, "El título debe tener máximo 100 caracteres"),
  description: z
    .string()
    .max(500, "La descripción debe tener máximo 500 caracteres")
    .default(""),
  startDate: z
    .string()
    .min(1, "La fecha de inicio es requerida"),
  endDate: z
    .string()
    .min(1, "La fecha de fin es requerida"),
  type: z.enum(["birthday", "meeting", "school", "family", "reminder"], {
    required_error: "El tipo de evento es requerido",
  }),
});

export const updateEventSchema = createEventSchema.partial();

export type CreateEventFormInput = z.input<typeof createEventSchema>;
export type UpdateEventFormInput = z.input<typeof updateEventSchema>;
