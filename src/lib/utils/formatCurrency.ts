// ─── Currency Formatter ─────────────────────────────────────────────

/**
 * Format a number as Costa Rican Colones (CRC).
 * @example formatCurrency(15000) → "₡15 000"
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("es-CR", {
    style: "currency",
    currency: "CRC",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}
