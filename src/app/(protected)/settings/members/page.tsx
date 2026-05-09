// ─── Settings / Members Page ────────────────────────────────────────

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Trash2 } from "lucide-react";
import { useFirebase } from "@/lib/services/context";
import { useAuthStore } from "@/stores/auth-store";
import { useToast } from "@/components/shared/toast";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import type { FamilyMember } from "@/types/user";

const roleLabels: Record<string, string> = {
  admin: "Admin", padre: "Padre", madre: "Madre",
  hijo: "Hijo", hija: "Hija", familiar: "Familiar",
};

export default function SettingsMembersPage() {
  const router = useRouter();
  const service = useFirebase();
  const { user, family } = useAuthStore();
  const { showToast } = useToast();
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [memberToRemove, setMemberToRemove] = useState<FamilyMember | null>(null);

  useEffect(() => {
    service.getFamilyMembers().then(setMembers).catch(() => {});
  }, [service]);

  const handleRemove = async () => {
    if (!memberToRemove) return;
    try {
      await service.removeMember(family?.id ?? "", memberToRemove.id);
      setMembers((prev) => prev.filter((m) => m.id !== memberToRemove.id));
      showToast("success", "Miembro eliminado");
    } catch {
      showToast("error", "Error al eliminar");
    }
  };

  const handleChangeRole = async (memberId: string, role: FamilyMember["role"]) => {
    try {
      await service.updateMemberRole(family?.id ?? "", memberId, role);
      setMembers((prev) =>
        prev.map((m) => (m.id === memberId ? { ...m, role } : m))
      );
      showToast("success", "Rol actualizado");
    } catch {
      showToast("error", "Error al actualizar");
    }
  };

  if (user?.role !== "admin") {
    return (
      <div className="text-center py-20">
        <p className="text-soft-gray">Solo el administrador puede gestionar miembros</p>
        <Button variant="ghost" onClick={() => router.back()} className="mt-4">Volver</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-xl">
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 text-sm text-soft-gray hover:text-soft-black"
      >
        <ArrowLeft className="h-4 w-4" /> Volver a Ajustes
      </button>

      <h1 className="font-playfair text-2xl font-bold text-soft-black">Gestionar miembros</h1>

      <div className="space-y-3">
        {members.map((member) => (
          <div
            key={member.id}
            className="flex items-center gap-4 rounded-xl border border-soft-gray/10 bg-warm-white p-4"
          >
            <Avatar src={member.photoURL} alt={member.displayName} size="md" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-soft-black truncate">{member.displayName}</p>
              <p className="text-xs text-soft-gray truncate">{member.email}</p>
            </div>

            <select
              value={member.role}
              onChange={(e) => handleChangeRole(member.id, e.target.value as FamilyMember["role"])}
              className="rounded-lg border border-soft-gray/20 bg-warm-white px-2 py-1 text-xs text-soft-black outline-none"
            >
              {Object.entries(roleLabels).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>

            <button
              onClick={() => setMemberToRemove(member)}
              className="rounded-lg p-2 text-soft-gray-light hover:bg-danger/10 hover:text-danger"
              aria-label="Eliminar miembro"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={!!memberToRemove}
        onClose={() => setMemberToRemove(null)}
        onConfirm={handleRemove}
        title="Eliminar miembro"
        description={`¿Estás seguro de eliminar a ${memberToRemove?.displayName}? Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        variant="danger"
      />
    </div>
  );
}
