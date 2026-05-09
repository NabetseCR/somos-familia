// ─── Settings Page ──────────────────────────────────────────────────

"use client";

import { useRouter } from "next/navigation";
import { Settings as SettingsIcon, Users, Shield, Bell, Palette } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";

const links = [
  { href: "/settings/members", label: "Gestionar miembros", description: "Roles, invitaciones y permisos", icon: Users },
  { href: "#", label: "Privacidad", description: "Configuración de privacidad familiar", icon: Shield, disabled: true },
  { href: "#", label: "Notificaciones", description: "Preferencias de notificaciones", icon: Bell, disabled: true },
  { href: "#", label: "Apariencia", description: "Tema y personalización", icon: Palette, disabled: true },
];

export default function SettingsPage() {
  const router = useRouter();

  return (
    <div className="space-y-6 max-w-xl">
      <PageHeader title="Ajustes" description="Configuración de la familia" />

      <div className="space-y-2">
        {links.map((link) => (
          <button
            key={link.label}
            onClick={() => !link.disabled && router.push(link.href)}
            disabled={link.disabled}
            className="flex w-full items-center gap-4 rounded-xl border border-soft-gray/10 bg-warm-white p-4 text-left hover:border-soft-gray/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <link.icon className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-soft-black">{link.label}</p>
              <p className="text-xs text-soft-gray">{link.description}</p>
            </div>
            {link.disabled && (
              <span className="text-xs text-soft-gray-light">Pronto</span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
