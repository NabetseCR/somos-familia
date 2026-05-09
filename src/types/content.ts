// ─── Devotional & Article Types ─────────────────────────────────────

export type DevotionalType = "devotional" | "verse" | "reflection";

export interface Devotional {
  id: string;
  date: string;
  title: string;
  content: string;
  verse: string;
  verseReference: string;
  reflection: string;
  type: DevotionalType;
  createdAt: string;
}

export type ArticleCategory =
  | "science"
  | "economy"
  | "sports"
  | "philosophy"
  | "technology"
  | "finance"
  | "health";

export const ARTICLE_CATEGORIES: { value: ArticleCategory; label: string; emoji: string }[] = [
  { value: "science", label: "Ciencia", emoji: "🔬" },
  { value: "economy", label: "Economía", emoji: "💹" },
  { value: "sports", label: "Deportes", emoji: "⚽" },
  { value: "philosophy", label: "Filosofía", emoji: "🤔" },
  { value: "technology", label: "Tecnología", emoji: "💻" },
  { value: "finance", label: "Educación Financiera", emoji: "💰" },
  { value: "health", label: "Salud", emoji: "🏥" },
];

export interface Article {
  id: string;
  title: string;
  content: string;
  category: ArticleCategory;
  author: string;
  imageURL: string | null;
  readTime: number;
  publishDate: string;
  tags: string[];
  isFavorite?: boolean;
}
