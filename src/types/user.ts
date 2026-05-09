// ─── User & Family Types ─────────────────────────────────────────────

export type FamilyRole = "admin" | "padre" | "madre" | "hijo" | "hija" | "familiar";

export type Relationship = "padre" | "madre" | "hijo" | "hija" | "abuelo" | "abuela" | "tio" | "tia" | "primo" | "prima" | "sobrino" | "sobrina" | "esposo" | "esposa" | "otro";

export interface User {
  id: string;
  email: string;
  displayName: string;
  role: FamilyRole;
  photoURL: string | null;
  familyId: string;
  createdAt: string;
  updatedAt: string;
}

export interface FamilyProfile {
  id: string;
  name: string;
  motto: string;
  photoURL: string | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  memberCount: number;
}

export interface FamilyMember {
  id: string;
  userId: string;
  displayName: string;
  email: string;
  role: FamilyRole;
  photoURL: string | null;
  age: number | null;
  relationship: Relationship | null;
  joinedAt: string;
}
