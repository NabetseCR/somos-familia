// ─── Profile Page (Own Profile) ─────────────────────────────────────

"use client";

import { useState } from "react";
import { useAuthStore } from "@/stores/auth-store";
import { useFirebase } from "@/lib/services/context";
import { useToast } from "@/components/shared/toast";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/page-header";
import { ImageUpload } from "@/components/shared/image-upload";

const roleLabels: Record<string, string> = {
  admin: "Administrador", padre: "Padre", madre: "Madre",
  hijo: "Hijo", hija: "Hija", familiar: "Familiar",
};

export default function ProfilePage() {
  const { user } = useAuthStore();
  const service = useFirebase();
  const { showToast } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  const [displayName, setDisplayName] = useState(user?.displayName ?? "");

  if (!user) return null;

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await service.updateFamilyMember(user.id, { displayName });
      showToast("success", "Perfil actualizado");
    } catch {
      showToast("error", "Error al actualizar");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-xl">
      <PageHeader title="Mi Perfil" description="Administrá tu información personal" />

      <div className="rounded-xl border border-soft-gray/10 bg-warm-white p-6 space-y-6">
        <div className="flex flex-col items-center gap-4">
          <ImageUpload
            value={user.photoURL}
            onChange={async (url) => {
              showToast("info", "Foto actualizada (modo demo)");
            }}
          />
          <div className="text-center">
            <h2 className="text-lg font-semibold text-soft-black">{user.displayName}</h2>
            <Badge variant="info" className="mt-1">
              {roleLabels[user.role] || user.role}
            </Badge>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-soft-black mb-1.5">Nombre</label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full rounded-lg border border-soft-gray/20 bg-warm-white px-3 py-2.5 text-sm outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-soft-black mb-1.5">Correo</label>
            <input
              type="email"
              value={user.email}
              disabled
              className="w-full rounded-lg border border-soft-gray/10 bg-soft-gray/5 px-3 py-2.5 text-sm text-soft-gray"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-soft-black mb-1.5">Rol</label>
            <input
              type="text"
              value={roleLabels[user.role] || user.role}
              disabled
              className="w-full rounded-lg border border-soft-gray/10 bg-soft-gray/5 px-3 py-2.5 text-sm text-soft-gray"
            />
          </div>

          <Button onClick={handleSave} disabled={isSaving} className="w-full">
            {isSaving ? "Guardando..." : "Guardar cambios"}
          </Button>
        </div>
      </div>
    </div>
  );
}
