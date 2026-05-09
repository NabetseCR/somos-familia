// ─── Language Switcher ───────────────────────────────────────────────

"use client";

import { Globe } from "lucide-react";
import { useLocaleStore } from "@/stores/locale-store";

export function LanguageSwitcher() {
  const { locale, toggleLocale } = useLocaleStore();

  return (
    <button
      onClick={toggleLocale}
      className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium text-soft-gray hover:text-primary hover:bg-primary/5 transition-colors"
      title={locale === "es" ? "Switch to English" : "Cambiar a Español"}
    >
      <Globe className="h-3.5 w-3.5" />
      <span className="uppercase">{locale === "es" ? "EN" : "ES"}</span>
    </button>
  );
}
