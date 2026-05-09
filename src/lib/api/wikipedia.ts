// ─── Wikipedia API Client ────────────────────────────────────────────
// Free REST API: https://en.wikipedia.org/api/rest_v1 — no auth required

interface WikiSummary {
  title: string;
  displaytitle: string;
  extract: string;
  extract_html: string;
  thumbnail?: { source: string; width: number; height: number };
  content_urls: { desktop: { page: string } };
}

const WIKI_BASE = "https://en.wikipedia.org/api/rest_v1/page/summary";

const TOPICS_BY_CATEGORY: Record<string, string[]> = {
  science: [
    "Science", "Physics", "Biology", "Chemistry", "Astronomy", "Earth", "Evolution",
    "Periodic_table", "Climate_change", "DNA", "Human_brain",
  ],
  economy: [
    "Economics", "Supply_and_demand", "Inflation", "Market_(economics)", "Cryptocurrency",
    "International_trade", "Gross_domestic_product", "Central_bank",
  ],
  sports: [
    "Sport", "Football", "Basketball", "Olympic_Games", "Swimming_(sport)", "Tennis",
    "Marathon", "Gymnastics",
  ],
  philosophy: [
    "Philosophy", "Ethics", "Stoicism", "Aristotle", "Plato", "Logic", "Free_will",
    "Consciousness", "Existentialism",
  ],
  technology: [
    "Technology", "Artificial_intelligence", "Internet", "Smartphone", "Computer",
    "Blockchain", "Renewable_energy", "SpaceX", "Quantum_computing", "Robot",
  ],
  finance: [
    "Personal_finance", "Investment", "Stock_market", "Compound_interest", "Budget",
    "Retirement", "Insurance", "Financial_literacy",
  ],
  health: [
    "Health", "Nutrition", "Exercise", "Sleep", "Mental_health", "Vitamin",
    "Meditation", "Human_nutrition", "Immune_system", "Yoga",
  ],
};

export interface WikiArticleResult {
  title: string;
  content: string;
  url: string;
  imageURL: string | null;
  category: string;
}

export async function fetchWikiArticles(category: string, count = 6): Promise<WikiArticleResult[]> {
  const topics = TOPICS_BY_CATEGORY[category] || [category];
  const shuffled = [...topics].sort(() => Math.random() - 0.5).slice(0, count);

  const results = await Promise.allSettled(
    shuffled.map(async (topic) => {
      try {
        const res = await fetch(`${WIKI_BASE}/${encodeURIComponent(topic)}`);
        if (!res.ok) return null;
        const data: WikiSummary = await res.json();
        return {
          title: data.displaytitle.replace(/<[^>]+>/g, ""),
          content: data.extract.slice(0, 500),
          url: data.content_urls.desktop.page,
          imageURL: data.thumbnail?.source ?? null,
          category,
        };
      } catch {
        return null;
      }
    })
  );

  return results
    .filter((r): r is PromiseFulfilledResult<WikiArticleResult | null> => r.status === "fulfilled")
    .map((r) => r.value)
    .filter((r): r is WikiArticleResult => r !== null);
}
