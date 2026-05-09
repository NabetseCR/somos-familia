// ─── Trip Types ──────────────────────────────────────────────────────

export type TripStatus = "planning" | "active" | "completed" | "cancelled";
export type ActivityCategory = "transport" | "food" | "lodging" | "activity" | "sightseeing" | "other";
export type PackingCategory = "clothing" | "toiletries" | "electronics" | "documents" | "medications" | "kids" | "other";

export const TRIP_STATUS_LABELS: Record<TripStatus, string> = {
  planning: "Planificando",
  active: "En curso",
  completed: "Completado",
  cancelled: "Cancelado",
};

export const ACTIVITY_CATEGORIES: { value: ActivityCategory; label: string; emoji: string }[] = [
  { value: "transport", label: "Transporte", emoji: "🚗" },
  { value: "food", label: "Comida", emoji: "🍽️" },
  { value: "lodging", label: "Hospedaje", emoji: "🏨" },
  { value: "activity", label: "Actividad", emoji: "🎯" },
  { value: "sightseeing", label: "Turismo", emoji: "📸" },
  { value: "other", label: "Otro", emoji: "📋" },
];

export const PACKING_CATEGORIES: { value: PackingCategory; label: string; emoji: string }[] = [
  { value: "clothing", label: "Ropa", emoji: "👕" },
  { value: "toiletries", label: "Aseo", emoji: "🪥" },
  { value: "electronics", label: "Electrónicos", emoji: "📱" },
  { value: "documents", label: "Documentos", emoji: "📄" },
  { value: "medications", label: "Medicamentos", emoji: "💊" },
  { value: "kids", label: "Niños", emoji: "🧸" },
  { value: "other", label: "Otros", emoji: "📦" },
];

export interface Trip {
  id: string;
  familyId: string;
  destination: string;
  description: string;
  startDate: string;
  endDate: string;
  status: TripStatus;
  budget: number;
  expenses: number;
  coverImage: string | null;
  dayCount: number;
  createdBy: string;
  createdAt: string;
}

export interface TripDay {
  id: string;
  tripId: string;
  day: number;
  date: string;
  activities: TripActivity[];
}

export interface TripActivity {
  id: string;
  dayId: string;
  title: string;
  description: string;
  time: string | null;
  location: string | null;
  category: ActivityCategory;
  order: number;
}

export interface PackingItem {
  id: string;
  tripId: string;
  name: string;
  quantity: number;
  category: PackingCategory;
  packed: boolean;
  assignedTo: string | null;
}

export interface CreateTripInput {
  destination: string;
  description: string;
  startDate: string;
  endDate: string;
  budget: number;
}

export interface CreateActivityInput {
  title: string;
  description: string;
  time: string | null;
  location: string | null;
  category: ActivityCategory;
}

export interface CreatePackingItemInput {
  name: string;
  quantity: number;
  category: PackingCategory;
  assignedTo: string | null;
}
