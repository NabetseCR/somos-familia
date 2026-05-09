// ─── ServiceProvider Context ─────────────────────────────────────────
// React context providing IFirebaseService to client components.

"use client";

import React, { createContext, useContext, useMemo } from "react";
import type { IFirebaseService } from "./types";
import { createFirebaseService } from "./factory";

const ServiceContext = createContext<IFirebaseService | null>(null);

export function ServiceProvider({ children }: { children: React.ReactNode }) {
  const service = useMemo(() => createFirebaseService(), []);

  return (
    <ServiceContext.Provider value={service}>
      {children}
    </ServiceContext.Provider>
  );
}

/**
 * Hook to access the Firebase service from any client component.
 * Must be used within a <ServiceProvider>.
 */
export function useFirebase(): IFirebaseService {
  const service = useContext(ServiceContext);
  if (!service) {
    throw new Error(
      "useFirebase() — ServiceProvider not found. Wrap your app with <ServiceProvider>."
    );
  }
  return service;
}
