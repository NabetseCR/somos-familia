// ─── className Utility (clsx + tailwind-merge) ────────────────────────

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merge Tailwind CSS classNames with conflict resolution.
 * Combines clsx (conditional classes) with twMerge (Tailwind deduplication).
 *
 * @example
 * cn("px-4 py-2", isActive && "bg-primary", className)
 * cn("text-red-500", "text-blue-500")  // → "text-blue-500"
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
