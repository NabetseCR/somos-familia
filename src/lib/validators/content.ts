// ─── Content Validators (Zod) ───────────────────────────────────────

import { z } from "zod";

export const createDevotionalSchema = z.object({
  title: z.string().min(1, "El título es requerido").max(200),
  content: z.string().min(1, "El contenido es requerido"),
  verse: z.string().default(""),
  verseReference: z.string().default(""),
  reflection: z.string().default(""),
  type: z.enum(["devotional", "verse", "reflection"]),
});

export const createArticleSchema = z.object({
  title: z.string().min(1, "El título es requerido").max(200),
  content: z.string().min(1, "El contenido es requerido"),
  category: z.enum(["science", "economy", "sports", "philosophy", "technology", "finance", "health"]),
  author: z.string().default("Somos Familia"),
  readTime: z.number().min(1).default(5),
  tags: z.array(z.string()).default([]),
});

export type CreateDevotionalInput = z.input<typeof createDevotionalSchema>;
export type CreateArticleInput = z.input<typeof createArticleSchema>;
