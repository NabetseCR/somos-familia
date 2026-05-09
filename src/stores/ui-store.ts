// ─── UI Store (Zustand, session-only) ────────────────────────────────
// Manages ephemeral UI state: sidebar, modals, mobile nav.

"use client";

import { create } from "zustand";

export interface UIState {
  // Navigation
  isSidebarOpen: boolean;
  isMobileNavOpen: boolean;
  toggleSidebar: () => void;
  toggleMobileNav: () => void;
  closeAll: () => void;

  // Active module
  activeModule: string | null;
  setActiveModule: (module: string | null) => void;
}

export const useUIStore = create<UIState>()((set) => ({
  isSidebarOpen: true,
  isMobileNavOpen: false,

  toggleSidebar: () =>
    set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),

  toggleMobileNav: () =>
    set((state) => ({ isMobileNavOpen: !state.isMobileNavOpen })),

  closeAll: () => set({ isSidebarOpen: false, isMobileNavOpen: false }),

  activeModule: null,
  setActiveModule: (module) => set({ activeModule: module }),
}));
