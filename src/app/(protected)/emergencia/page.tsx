// ─── Emergency Dashboard ───────────────────────────────────────────

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShieldAlert, Phone, MapPin, AlertTriangle, CheckCircle2, Circle,
  Users, Siren, ArrowRight, Plus,
} from "lucide-react";
import { useFirebase } from "@/lib/services/context";
import { useAuthStore } from "@/stores/auth-store";
import { useToast } from "@/components/shared/toast";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { EmergencyContact, EmergencyAlert, FamilyMemberLocation, SafetyChecklist, AlertSeverity } from "@/types/emergency";
import { ALERT_SEVERITY_LABELS } from "@/types/emergency";

const severityColors: Record<string, "default" | "info" | "warning" | "danger"> = {
  low: "info", medium: "warning", high: "danger", critical: "danger",
};

export default function EmergenciaPage() {
  const service = useFirebase();
  const { user } = useAuthStore();
  const { showToast } = useToast();
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [alerts, setAlerts] = useState<EmergencyAlert[]>([]);
  const [locations, setLocations] = useState<FamilyMemberLocation[]>([]);
  const [checklist, setChecklist] = useState<SafetyChecklist | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showAlertForm, setShowAlertForm] = useState(false);
  const [alertForm, setAlertForm] = useState({ severity: "high" as AlertSeverity, message: "" });

  const familyId = user?.familyId ?? "mock-family-1";

  useEffect(() => {
    Promise.all([
      service.getEmergencyContacts(familyId),
      service.getEmergencyAlerts(familyId),
      service.getMemberLocations(familyId),
      service.getSafetyChecklist(familyId),
    ]).then(([c, a, l, s]) => {
      setContacts(c); setAlerts(a); setLocations(l); setChecklist(s);
    }).finally(() => setIsLoading(false));
  }, [service, familyId]);

  const handleSendAlert = async () => {
    if (!alertForm.message) return;
    try {
      const alert = await service.sendEmergencyAlert(familyId, { severity: alertForm.severity, message: alertForm.message, latitude: null, longitude: null });
      setAlerts((prev) => [alert, ...prev]);
      setAlertForm({ severity: "high", message: "" });
      setShowAlertForm(false);
      showToast("success", "Alerta enviada a la familia");
    } catch { showToast("error", "Error al enviar alerta"); }
  };

  const handleAcknowledge = async (alertId: string) => {
    try {
      const updated = await service.acknowledgeAlert(familyId, alertId, user?.id ?? "mock-user");
      setAlerts((prev) => prev.map((a) => a.id === alertId ? updated : a));
    } catch { showToast("error", "Error"); }
  };

  const handleToggleItem = async (itemId: string) => {
    try {
      const item = await service.toggleSafetyItem(familyId, itemId, user?.id ?? "mock-user");
      if (checklist) {
        setChecklist({ ...checklist, items: checklist.items.map((i) => i.id === itemId ? item : i) });
      }
    } catch { showToast("error", "Error"); }
  };

  const priorityContacts = contacts.filter((c) => c.isPriority);
  const checkedItems = checklist?.items.filter((i) => i.checked).length ?? 0;
  const totalItems = checklist?.items.length ?? 0;

  if (isLoading) return <div className="text-center py-20"><div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" /></div>;

  return (
    <div className="space-y-6">
      <PageHeader title="Emergencia" description="Contactos de emergencia, ubicación familiar y alertas" />

      <div className="rounded-xl border-2 border-danger/20 bg-danger/5 p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-danger/15 text-danger">
            <Siren className="h-6 w-6" />
          </div>
          <div>
            <h2 className="font-playfair text-lg font-semibold text-danger">Alerta de Emergencia</h2>
            <p className="text-sm text-soft-gray">Notificá a toda tu familia en segundos</p>
          </div>
        </div>

        {showAlertForm ? (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {(["low", "medium", "high", "critical"] as AlertSeverity[]).map((s) => (
                <button key={s} onClick={() => setAlertForm({ ...alertForm, severity: s })} className={cn(
                  "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
                  alertForm.severity === s
                    ? s === "critical" ? "bg-danger text-white" : s === "high" ? "bg-danger/80 text-white" : s === "medium" ? "bg-warning text-white" : "bg-info text-white"
                    : "bg-soft-gray/5 text-soft-gray hover:bg-soft-gray/10"
                )}>
                  {ALERT_SEVERITY_LABELS[s]}
                </button>
              ))}
            </div>
            <textarea value={alertForm.message} onChange={(e) => setAlertForm({ ...alertForm, message: e.target.value })} placeholder="Describí la emergencia..." rows={3} className="w-full rounded-lg border border-danger/30 bg-warm-white px-3 py-2 text-sm resize-none" />
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={() => setShowAlertForm(false)}>Cancelar</Button>
              <Button variant="danger" size="sm" onClick={handleSendAlert}><Siren className="mr-1.5 h-4 w-4" /> Enviar alerta</Button>
            </div>
          </div>
        ) : (
          <Button variant="danger" size="lg" onClick={() => setShowAlertForm(true)} className="w-full sm:w-auto text-base">
            <AlertTriangle className="mr-2 h-5 w-5" /> Activar alerta de emergencia
          </Button>
        )}
      </div>

      {alerts.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-playfair font-semibold text-soft-black">Alertas recientes</h3>
          {alerts.slice(0, 3).map((alert) => (
            <div key={alert.id} className={cn("rounded-xl border p-4", alert.severity === "critical" ? "border-danger/30 bg-danger/5" : alert.severity === "high" ? "border-danger/20 bg-danger/[0.03]" : "border-soft-gray/10 bg-warm-white")}>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <Badge variant={severityColors[alert.severity]}>{ALERT_SEVERITY_LABELS[alert.severity]}</Badge>
                  <span className="text-xs text-soft-gray-light">{new Date(alert.createdAt).toLocaleString("es-CR")}</span>
                </div>
                <span className="text-xs text-soft-gray">{alert.sentByName}</span>
              </div>
              <p className="mt-2 text-sm text-soft-black">{alert.message}</p>
              <div className="mt-3 flex items-center gap-2">
                <span className="text-xs text-soft-gray">{alert.acknowledgedBy.length} confirmado{alert.acknowledgedBy.length !== 1 ? "s" : ""}</span>
                {!alert.acknowledgedBy.includes(user?.id ?? "mock-user") && (
                  <Button variant="ghost" size="sm" onClick={() => handleAcknowledge(alert.id)} className="text-xs"><CheckCircle2 className="mr-1 h-3 w-3" /> Confirmar recepción</Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-playfair font-semibold text-soft-black flex items-center gap-2"><Phone className="h-4 w-4" /> Contactos de emergencia</h3>
            <Link href="/emergencia/contactos" className="text-sm text-primary hover:underline flex items-center gap-1">Ver todos <ArrowRight className="h-3 w-3" /></Link>
          </div>
          <div className="space-y-2">
            {priorityContacts.slice(0, 4).map((c) => (
              <div key={c.id} className="flex items-center gap-3 rounded-lg border border-soft-gray/10 bg-warm-white p-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-danger/10 text-danger"><Phone className="h-4 w-4" /></div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-soft-black">{c.name}</p>
                  <p className="text-xs text-soft-gray">{c.phone} — {c.relationship}</p>
                </div>
              </div>
            ))}
            {contacts.length === 0 && <p className="text-sm text-soft-gray italic">Sin contactos de emergencia</p>}
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="font-playfair font-semibold text-soft-black flex items-center gap-2"><MapPin className="h-4 w-4" /> Ubicación familiar</h3>
          <div className="space-y-2">
            {locations.filter((l) => l.isSharing).map((loc) => (
              <div key={loc.memberId} className="flex items-center gap-3 rounded-lg border border-soft-gray/10 bg-warm-white p-3">
                <div className={cn("flex h-9 w-9 items-center justify-center rounded-lg", loc.isSharing ? "bg-success/10 text-success" : "bg-soft-gray/5 text-soft-gray-light")}>
                  <MapPin className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-soft-black">{loc.memberName}</p>
                  <p className="text-xs text-soft-gray">
                    {loc.isSharing ? `${loc.latitude.toFixed(4)}, ${loc.longitude.toFixed(4)} — ${Math.round((Date.now() - new Date(loc.updatedAt).getTime()) / 60000)} min atrás` : "No compartiendo"}
                  </p>
                </div>
                <span className={cn("h-2 w-2 rounded-full", loc.isSharing ? "bg-success" : "bg-soft-gray-light")} />
              </div>
            ))}
            {locations.length === 0 && <p className="text-sm text-soft-gray italic">Sin ubicaciones disponibles</p>}
          </div>
        </div>
      </div>

      {checklist && (
        <div className="rounded-xl border border-soft-gray/10 bg-warm-white p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-playfair font-semibold text-soft-black flex items-center gap-2"><ShieldAlert className="h-4 w-4" /> {checklist.name}</h3>
            <span className="text-sm text-soft-gray">{checkedItems}/{totalItems} completo</span>
          </div>
          <div className="h-2 rounded-full bg-soft-gray/10 mb-4">
            <div className="h-full rounded-full bg-success" style={{ width: `${totalItems > 0 ? Math.round((checkedItems / totalItems) * 100) : 0}%` }} />
          </div>
          <div className="space-y-1.5">
            {checklist.items.map((item) => (
              <button key={item.id} onClick={() => handleToggleItem(item.id)} className={cn("flex items-center gap-3 w-full rounded-lg p-3 text-left transition-colors hover:bg-soft-gray/[0.03]", item.checked && "opacity-70")}>
                {item.checked ? <CheckCircle2 className="h-5 w-5 text-success shrink-0" /> : <Circle className="h-5 w-5 text-soft-gray-light shrink-0" />}
                <div>
                  <p className={cn("text-sm font-medium", item.checked && "line-through text-soft-gray")}>{item.name}</p>
                  <p className="text-xs text-soft-gray-light">{item.description}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
