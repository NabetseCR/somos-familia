// ─── Members Page ───────────────────────────────────────────────────

"use client";

import { useEffect, useState } from "react";
import { Plus, Users, Mail } from "lucide-react";
import { useFirebase } from "@/lib/services/context";
import { useAuthStore } from "@/stores/auth-store";
import { useToast } from "@/components/shared/toast";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/page-header";
import { MemberCardSkeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import type { FamilyMember } from "@/types/user";

const roleLabels: Record<string, string> = {
  admin: "Administrador",
  padre: "Padre",
  madre: "Madre",
  hijo: "Hijo",
  hija: "Hija",
  familiar: "Familiar",
};

const roleColors: Record<string, "default" | "info" | "success" | "purple"> = {
  admin: "info",
  padre: "info",
  madre: "purple",
  hijo: "success",
  hija: "success",
  familiar: "default",
};

export default function MembersPage() {
  const service = useFirebase();
  const { user, family } = useAuthStore();
  const { showToast } = useToast();
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const m = await service.getFamilyMembers();
        setMembers(m);
      } catch {
        showToast("error", "Error al cargar miembros");
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [service, showToast]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Miembros de la Familia"
        description={family?.name ? `${family.name} — ${members.length + 1} miembros` : undefined}
        actions={
          <Button size="sm" onClick={() => showToast("info", "Funcionalidad próximamente")}>
            <Plus className="mr-1.5 h-4 w-4" /> Invitar
          </Button>
        }
      />

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <MemberCardSkeleton key={i} />
          ))}
        </div>
      ) : members.length === 0 ? (
        <EmptyState
          icon={<Users className="h-12 w-12" />}
          title="Sin miembros adicionales"
          description="Invitá a los miembros de tu familia para empezar a compartir"
          action={{ label: "Invitar miembro", onClick: () => showToast("info", "Próximamente") }}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {members.map((member) => (
            <div
              key={member.id}
              className="rounded-xl border border-soft-gray/10 bg-warm-white p-5 flex flex-col items-center text-center hover:border-soft-gray/20 transition-colors"
            >
              <Avatar src={member.photoURL} alt={member.displayName} size="xl" />
              <h3 className="mt-3 font-semibold text-soft-black">{member.displayName}</h3>
              <Badge variant={roleColors[member.role] || "default"} className="mt-1">
                {roleLabels[member.role] || member.role}
              </Badge>
              {member.age && (
                <p className="mt-2 text-xs text-soft-gray">{member.age} años</p>
              )}
              <p className="mt-1 text-xs text-soft-gray-light flex items-center gap-1">
                <Mail className="h-3 w-3" /> {member.email}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
