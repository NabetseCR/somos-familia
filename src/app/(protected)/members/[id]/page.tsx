// ─── Member Profile Page ────────────────────────────────────────────

"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Mail, Calendar, User } from "lucide-react";
import { useFirebase } from "@/lib/services/context";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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

export default function MemberProfilePage() {
  const params = useParams();
  const router = useRouter();
  const service = useFirebase();
  const [member, setMember] = useState<FamilyMember | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const members = await service.getFamilyMembers();
        const found = members.find((m) => m.id === params.id);
        setMember(found || null);
      } catch {
        // ignore
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [service, params.id]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!member) {
    return (
      <div className="text-center py-20">
        <p className="text-soft-gray">Miembro no encontrado</p>
        <Button variant="ghost" onClick={() => router.back()} className="mt-4">
          Volver
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 text-sm text-soft-gray hover:text-soft-black"
      >
        <ArrowLeft className="h-4 w-4" /> Volver
      </button>

      <div className="rounded-xl border border-soft-gray/10 bg-warm-white p-8 text-center">
        <Avatar src={member.photoURL} alt={member.displayName} size="xl" className="mx-auto" />
        <h1 className="mt-4 font-playfair text-2xl font-bold text-soft-black">
          {member.displayName}
        </h1>
        <Badge variant={roleColors[member.role] || "default"} className="mt-2">
          {roleLabels[member.role] || member.role}
        </Badge>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg bg-soft-gray/5 p-4">
            <Mail className="mx-auto h-5 w-5 text-soft-gray-light" />
            <p className="mt-2 text-xs text-soft-gray">Correo</p>
            <p className="text-sm font-medium text-soft-black">{member.email}</p>
          </div>
          <div className="rounded-lg bg-soft-gray/5 p-4">
            <Calendar className="mx-auto h-5 w-5 text-soft-gray-light" />
            <p className="mt-2 text-xs text-soft-gray">Miembro desde</p>
            <p className="text-sm font-medium text-soft-black">
              {new Date(member.joinedAt).toLocaleDateString("es-CR", { year: "numeric", month: "long" })}
            </p>
          </div>
          <div className="rounded-lg bg-soft-gray/5 p-4">
            <User className="mx-auto h-5 w-5 text-soft-gray-light" />
            <p className="mt-2 text-xs text-soft-gray">Edad</p>
            <p className="text-sm font-medium text-soft-black">
              {member.age ? `${member.age} años` : "—"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
