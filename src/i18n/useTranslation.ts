// ─── Translation Hook ───────────────────────────────────────────────

import { useLocaleStore, type Locale } from "@/stores/locale-store";
import es from "./es.json";
import en from "./en.json";

const messages: Record<Locale, Record<string, unknown>> = { es, en };

type DotPrefix<T extends string> = T extends "" ? "" : `.${T}`;

type DotNotation<T, Prefix extends string = ""> =
  T extends Record<string, unknown>
    ? {
        [K in keyof T & string]: T[K] extends Record<string, unknown>
          ? `${Prefix}${DotPrefix<Prefix>}${K}` | DotNotation<T[K], `${Prefix}${DotPrefix<Prefix>}${K}`>
          : `${Prefix}${DotPrefix<Prefix>}${K}`;
      }[keyof T & string]
    : never;

type TranslationKey = DotNotation<typeof es>;

function getNested(obj: Record<string, unknown>, path: string): string {
  return path.split(".").reduce<unknown>((acc, key) => {
    if (acc && typeof acc === "object" && key in acc) {
      return (acc as Record<string, unknown>)[key];
    }
    return path;
  }, obj) as string;
}

export function useT() {
  const locale = useLocaleStore((s) => s.locale);
  const dict = messages[locale] as Record<string, unknown>;

  return (key: TranslationKey, params?: Record<string, string | number>): string => {
    let value = getNested(dict, key);
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        value = value.replace(`{${k}}`, String(v));
      });
    }
    return value;
  };
}

export function getLocale(): Locale {
  return useLocaleStore.getState().locale;
}
