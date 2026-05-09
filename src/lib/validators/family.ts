// ─── Family Validators (Zod) ────────────────────────────────────────

import { z } from "zod";

export const familyProfileSchema = z.object({
  name: z
    .string()
    .min(1, "El nombre de la familia es requerido")
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(50, "El nombre debe tener máximo 50 caracteres"),
  motto: z
    .string()
    .max(100, "El lema debe tener máximo 100 caracteres")
    .optional(),
});

export const inviteMemberSchema = z.object({
  email: z
    .string()
    .min(1, "El correo es requerido")
    .email("Correo electrónico inválido"),
  displayName: z
    .string()
    .min(1, "El nombre es requerido")
    .min(2, "El nombre debe tener al menos 2 caracteres"),
  role: z.enum(["padre", "madre", "hijo", "hija", "familiar"], {
    required_error: "El rol es requerido",
  }),
});

export const editProfileSchema = z.object({
  displayName: z
    .string()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(50, "El nombre debe tener máximo 50 caracteres")
    .optional(),
  age: z
    .number()
    .min(0, "La edad no puede ser negativa")
    .max(120, "La edad no puede ser mayor a 120")
    .nullable()
    .optional(),
  relationship: z
    .enum(["padre", "madre", "hijo", "hija", "abuelo", "abuela", "tio", "tia", "primo", "prima", "sobrino", "sobrina", "esposo", "esposa", "otro"])
    .nullable()
    .optional(),
});

export type FamilyProfileInput = z.infer<typeof familyProfileSchema>;
export type InviteMemberInput = z.infer<typeof inviteMemberSchema>;
export type EditProfileInput = z.infer<typeof editProfileSchema>;
