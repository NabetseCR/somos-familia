// ─── Vault Types ────────────────────────────────────────────────────

export type VaultVisibility = "shared" | "private";

export const VAULT_VISIBILITY_LABELS: Record<VaultVisibility, string> = {
  shared: "Compartido",
  private: "Privado",
};

export interface VaultEntry {
  id: string;
  familyId: string;
  title: string;
  username: string;
  password: string;
  url: string;
  notes: string;
  visibility: VaultVisibility;
  createdBy: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateVaultEntryInput {
  title: string;
  username: string;
  password: string;
  url: string;
  notes: string;
  visibility: VaultVisibility;
}

export interface UpdateVaultEntryInput {
  title?: string;
  username?: string;
  password?: string;
  url?: string;
  notes?: string;
  visibility?: VaultVisibility;
}
