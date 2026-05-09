// ─── Feed Validators (Zod) ──────────────────────────────────────────

import { z } from "zod";

export const createPostSchema = z.object({
  content: z
    .string()
    .min(1, "El contenido es requerido")
    .max(2000, "El contenido debe tener máximo 2000 caracteres"),
  type: z.enum(["general", "photo", "event", "important"], {
    required_error: "El tipo de publicación es requerido",
  }),
});

export const createCommentSchema = z.object({
  content: z
    .string()
    .min(1, "El comentario no puede estar vacío")
    .max(500, "El comentario debe tener máximo 500 caracteres"),
});

export type CreatePostInput = z.infer<typeof createPostSchema>;
export type CreateCommentInput = z.infer<typeof createCommentSchema>;
