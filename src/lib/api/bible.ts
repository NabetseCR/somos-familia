// ─── Bible API Client ────────────────────────────────────────────────
// Free REST API: https://bible-api.com — no auth required

interface BibleVerse {
  book_id: string;
  book_name: string;
  chapter: number;
  verse: number;
  text: string;
}

interface BibleResponse {
  reference: string;
  verses: BibleVerse[];
  text: string;
  translation_id: string;
  translation_name: string;
  translation_note: string;
}

const BASE = "https://bible-api.com";

const DAILY_PASSAGES = [
  "John 3:16",
  "Psalm 23:1-6",
  "Isaiah 41:10",
  "Philippians 4:13",
  "Proverbs 3:5-6",
  "Romans 8:28",
  "Jeremiah 29:11",
  "Matthew 6:33",
  "Psalm 46:1",
  "1 Corinthians 13:4-7",
  "Deuteronomy 31:6",
  "Galatians 5:22-23",
  "Ephesians 2:8-9",
  "Romans 12:2",
  "Joshua 1:9",
  "Psalm 119:105",
  "Isaiah 40:31",
  "Matthew 11:28",
  "2 Timothy 1:7",
  "Psalm 27:1",
];

export interface BibleVerseResult {
  reference: string;
  text: string;
  bookName: string;
}

export async function fetchBiblePassage(passage: string): Promise<BibleVerseResult | null> {
  try {
    const res = await fetch(`${BASE}/${encodeURIComponent(passage)}`);
    if (!res.ok) return null;
    const data: BibleResponse = await res.json();
    return {
      reference: data.reference,
      text: data.text.trim(),
      bookName: data.verses[0]?.book_name ?? "",
    };
  } catch {
    return null;
  }
}

export async function fetchDailyVerse(): Promise<BibleVerseResult | null> {
  const passage = DAILY_PASSAGES[Math.floor(Math.random() * DAILY_PASSAGES.length)];
  return fetchBiblePassage(passage);
}

export function getPassageForDay(): string {
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 1).getTime()) / 86400000);
  return DAILY_PASSAGES[dayOfYear % DAILY_PASSAGES.length];
}
