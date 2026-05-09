// ─── Auth Store (Zustand, session-only) ──────────────────────────────
// Manages authentication state: current user, family context.

"use client";

import { create } from "zustand";
import type { User, FamilyProfile } from "@/types/user";

export interface AuthState {
  user: User | null;
  family: FamilyProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  setUser: (user: User | null) => void;
  setFamily: (family: FamilyProfile | null) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()((set) => ({
  user: null,
  family: null,
  isAuthenticated: false,
  isLoading: true,

  setUser: (user) =>
    set({ user, isAuthenticated: !!user }),

  setFamily: (family) => set({ family }),

  setLoading: (loading) => set({ isLoading: loading }),

  logout: () =>
    set({
      user: null,
      family: null,
      isAuthenticated: false,
      isLoading: false,
    }),
}));
