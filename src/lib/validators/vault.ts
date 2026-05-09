// ─── Vault Validators (Zod) ─────────────────────────────────────────

import { z } from "zod";

export const createVaultEntrySchema = z.object({
  title: z.string().min(1, "El título es requerido").max(200),
  username: z.string().max(100).default(""),
  password: z.string().min(1, "La contraseña es requerida").max(500),
  url: z.string().max(500).default(""),
  notes: z.string().max(1000).default(""),
  visibility: z.enum(["shared", "private"]).default("shared"),
});

export const updateVaultEntrySchema = z.object({
  title: z.string().min(1).max(200).optional(),
  username: z.string().max(100).optional(),
  password: z.string().min(1).max(500).optional(),
  url: z.string().max(500).optional(),
  notes: z.string().max(1000).optional(),
  visibility: z.enum(["shared", "private"]).optional(),
});

export type CreateVaultEntryFormInput = z.input<typeof createVaultEntrySchema>;
export type UpdateVaultEntryFormInput = z.input<typeof updateVaultEntrySchema>;
