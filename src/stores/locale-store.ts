// ─── Locale Store (Zustand + persist) ──────────────────────────────

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Locale = "es" | "en";

interface LocaleState {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
}

export const useLocaleStore = create<LocaleState>()(
  persist(
    (set) => ({
      locale: "es",
      setLocale: (locale) => set({ locale }),
      toggleLocale: () => set((s) => ({ locale: s.locale === "es" ? "en" : "es" })),
    }),
    { name: "somos-familia-locale" }
  )
);
