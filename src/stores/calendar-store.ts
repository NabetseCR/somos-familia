// ─── Calendar Store (Zustand, session-only) ─────────────────────────
// Manages calendar events and selected date.

"use client";

import { create } from "zustand";
import type { CalendarEvent } from "@/types/calendar";

export interface CalendarState {
  events: CalendarEvent[];
  isLoading: boolean;
  error: string | null;
  selectedDate: Date;

  setEvents: (events: CalendarEvent[]) => void;
  addEvent: (event: CalendarEvent) => void;
  updateEvent: (eventId: string, updates: Partial<CalendarEvent>) => void;
  removeEvent: (eventId: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setSelectedDate: (date: Date) => void;
}

export const useCalendarStore = create<CalendarState>()((set) => ({
  events: [],
  isLoading: true,
  error: null,
  selectedDate: new Date(),

  setEvents: (events) => set({ events, isLoading: false, error: null }),

  addEvent: (event) =>
    set((state) => ({ events: [...state.events, event] })),

  updateEvent: (eventId, updates) =>
    set((state) => ({
      events: state.events.map((e) =>
        e.id === eventId ? { ...e, ...updates } : e
      ),
    })),

  removeEvent: (eventId) =>
    set((state) => ({
      events: state.events.filter((e) => e.id !== eventId),
    })),

  setLoading: (isLoading) => set({ isLoading }),

  setError: (error) => set({ error, isLoading: false }),

  setSelectedDate: (selectedDate) => set({ selectedDate }),
}));
