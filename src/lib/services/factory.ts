// ─── Service Factory ─────────────────────────────────────────────────
// Returns the correct IFirebaseService implementation based on env var.

import type { IFirebaseService } from "./types";
import { MockFirebaseService } from "./mock";
import { RealFirebaseService } from "./real";

let cachedService: IFirebaseService | null = null;

/**
 * Returns the active Firebase service implementation.
 * - `NEXT_PUBLIC_USE_MOCK=true` → MockFirebaseService (dev mode)
 * - Otherwise → RealFirebaseService (production)
 */
export function createFirebaseService(): IFirebaseService {
  if (cachedService) return cachedService;

  const useMock =
    process.env.NEXT_PUBLIC_USE_MOCK === "true" ||
    process.env.NEXT_PUBLIC_USE_MOCK === "1";

  cachedService = useMock ? new MockFirebaseService() : new RealFirebaseService();

  if (typeof window !== "undefined") {
    console.log(
      `[SomosFamilia] Firebase service: ${
        useMock ? "MOCK (dev mode)" : "REAL (production)"
      }`
    );
  }

  return cachedService;
}

/** Reset the cached instance (useful for testing) */
export function resetServiceCache(): void {
  cachedService = null;
}
