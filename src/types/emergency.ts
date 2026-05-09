// ─── Emergency Types ─────────────────────────────────────────────────

export type AlertSeverity = "low" | "medium" | "high" | "critical";

export const ALERT_SEVERITY_LABELS: Record<AlertSeverity, string> = {
  low: "Informativa",
  medium: "Atención",
  high: "Urgente",
  critical: "Crítica",
};

export interface EmergencyContact {
  id: string;
  familyId: string;
  name: string;
  phone: string;
  relationship: string;
  isPriority: boolean;
  notes: string;
  createdAt: string;
}

export interface FamilyMemberLocation {
  memberId: string;
  memberName: string;
  latitude: number;
  longitude: number;
  updatedAt: string;
  isSharing: boolean;
}

export interface EmergencyAlert {
  id: string;
  familyId: string;
  sentBy: string;
  sentByName: string;
  severity: AlertSeverity;
  message: string;
  latitude: number | null;
  longitude: number | null;
  createdAt: string;
  acknowledgedBy: string[];
}

export interface SafetyItem {
  id: string;
  name: string;
  description: string;
  checked: boolean;
  checkedBy: string | null;
  checkedAt: string | null;
  order: number;
}

export interface SafetyChecklist {
  id: string;
  familyId: string;
  name: string;
  items: SafetyItem[];
  createdAt: string;
}

export interface CreateEmergencyContactInput {
  name: string;
  phone: string;
  relationship: string;
  isPriority: boolean;
  notes: string;
}

export interface CreateAlertInput {
  severity: AlertSeverity;
  message: string;
  latitude: number | null;
  longitude: number | null;
}

export interface CreateSafetyItemInput {
  name: string;
  description: string;
}
