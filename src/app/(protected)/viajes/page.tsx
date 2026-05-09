// ─── Trip List Page ─────────────────────────────────────────────────

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MapPin, Plus, Calendar, Wallet, Users, ArrowRight } from "lucide-react";
import { useFirebase } from "@/lib/services/context";
import { useAuthStore } from "@/stores/auth-store";
import { useToast } from "@/components/shared/toast";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Trip } from "@/types/trip";
import { TRIP_STATUS_LABELS } from "@/types/trip";

const statusColors: Record<string, "success" | "warning" | "default" | "info"> = {
  planning: "info",
  active: "success",
  completed: "default",
  cancelled: "warning",
};

export default function ViajesPage() {
  const service = useFirebase();
  const { user } = useAuthStore();
  const { showToast } = useToast();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ destination: "", description: "", startDate: "", endDate: "", budget: 0 });

  const familyId = user?.familyId ?? "mock-family-1";

  useEffect(() => {
    service.getTrips(familyId).then(setTrips).finally(() => setIsLoading(false));
  }, [service, familyId]);

  const handleCreate = async () => {
    if (!form.destination || !form.startDate || !form.endDate) return;
    try {
      const trip = await service.createTrip(familyId, {
        destination: form.destination,
        description: form.description,
        startDate: form.startDate,
        endDate: form.endDate,
        budget: form.budget,
      });
      setTrips((prev) => [...prev, trip]);
      setForm({ destination: "", description: "", startDate: "", endDate: "", budget: 0 });
      setShowForm(false);
      showToast("success", "Viaje creado");
    } catch { showToast("error", "Error al crear viaje"); }
  };

  const formatCurrency = (n: number) => `₡${n.toLocaleString("es-CR")}`;

  const tripCount = trips.filter((t) => t.status === "planning" || t.status === "active").length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Viajes Familiares"
        description={tripCount > 0 ? `${tripCount} viaje${tripCount > 1 ? "s" : ""} planeado${tripCount > 1 ? "s" : ""}` : "Planifiquen sus próximas aventuras juntos"}
        actions={<Button size="sm" onClick={() => setShowForm(true)}><Plus className="mr-1.5 h-4 w-4" /> Nuevo viaje</Button>}
      />

      {showForm && (
        <div className="rounded-xl border border-soft-gray/10 bg-warm-white p-5 space-y-4 max-w-md">
          <input type="text" value={form.destination} onChange={(e) => setForm({ ...form, destination: e.target.value })} placeholder="Destino (ej: Playa Tamarindo)" className="w-full rounded-lg border border-soft-gray/20 px-3 py-2 text-sm" />
          <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Descripción del viaje" rows={2} className="w-full rounded-lg border border-soft-gray/20 px-3 py-2 text-sm resize-none" />
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-xs text-soft-gray mb-1">Inicio</label><input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className="w-full rounded-lg border border-soft-gray/20 px-3 py-2 text-sm" /></div>
            <div><label className="block text-xs text-soft-gray mb-1">Fin</label><input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} className="w-full rounded-lg border border-soft-gray/20 px-3 py-2 text-sm" /></div>
          </div>
          <div><label className="block text-xs text-soft-gray mb-1">Presupuesto (₡)</label><input type="number" min="0" value={form.budget || ""} onChange={(e) => setForm({ ...form, budget: Number(e.target.value) })} placeholder="0" className="w-full rounded-lg border border-soft-gray/20 px-3 py-2 text-sm" /></div>
          <div className="flex gap-2"><Button variant="ghost" onClick={() => setShowForm(false)}>Cancelar</Button><Button onClick={handleCreate}>Crear viaje</Button></div>
        </div>
      )}

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2">{[...Array(2)].map((_, i) => <div key={i} className="animate-pulse h-48 rounded-xl bg-soft-gray/10" />)}</div>
      ) : trips.length === 0 ? (
        <div className="text-center py-16"><MapPin className="mx-auto h-12 w-12 text-soft-gray-light" /><p className="mt-4 text-soft-gray">Sin viajes aún. ¡Planifiquen la primera aventura!</p></div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {trips.map((trip) => (
            <Link key={trip.id} href={`/viajes/${trip.id}`} className="rounded-xl border border-soft-gray/10 bg-warm-white p-5 hover:border-primary/20 transition-colors group">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <MapPin className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-playfair font-semibold text-soft-black">{trip.destination}</h3>
                      <Badge variant={statusColors[trip.status]} className="text-[10px]">{TRIP_STATUS_LABELS[trip.status]}</Badge>
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-soft-gray line-clamp-2">{trip.description}</p>
                </div>
                <ArrowRight className="h-5 w-5 text-soft-gray-light shrink-0 mt-1 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              <div className="mt-4 flex items-center gap-4 text-xs text-soft-gray border-t border-soft-gray/10 pt-3">
                <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> {new Date(trip.startDate).toLocaleDateString("es-CR", { day: "numeric", month: "short" })} — {new Date(trip.endDate).toLocaleDateString("es-CR", { day: "numeric", month: "short" })}</span>
                <span className="flex items-center gap-1"><Wallet className="h-3.5 w-3.5" /> {formatCurrency(trip.budget)}</span>
                <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" /> {trip.dayCount} días</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
