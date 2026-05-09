// ─── Calendar Types ──────────────────────────────────────────────────

export type EventType = "birthday" | "meeting" | "school" | "family" | "reminder";

export interface CalendarEvent {
  id: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  type: EventType;
  createdBy: string;
  createdAt: string;
  color: string;
}

export interface CreateEventInput {
  familyId: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  type: EventType;
}

export interface UpdateEventInput {
  title?: string;
  description?: string;
  startDate?: string;
  endDate?: string;
  type?: EventType;
}
