// ─── Trip Detail Page ───────────────────────────────────────────────

"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft, MapPin, Calendar, Wallet, Plus, Trash2, Clock, Navigation, CheckCircle2, Circle,
  Package, Shirt, User,
} from "lucide-react";
import { useFirebase } from "@/lib/services/context";
import { useAuthStore } from "@/stores/auth-store";
import { useToast } from "@/components/shared/toast";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Trip, TripDay, TripActivity, PackingItem, ActivityCategory, PackingCategory } from "@/types/trip";
import { TRIP_STATUS_LABELS, ACTIVITY_CATEGORIES, PACKING_CATEGORIES } from "@/types/trip";

const statusColors: Record<string, "success" | "warning" | "default" | "info" | "danger"> = {
  planning: "info", active: "success", completed: "default", cancelled: "danger",
};

type Tab = "itinerario" | "equipaje";

export default function TripDetailPage() {
  const params = useParams();
  const router = useRouter();
  const service = useFirebase();
  const { user } = useAuthStore();
  const { showToast } = useToast();
  const [trip, setTrip] = useState<Trip | null>(null);
  const [days, setDays] = useState<TripDay[]>([]);
  const [packingItems, setPackingItems] = useState<PackingItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [tab, setTab] = useState<Tab>("itinerario");

  const familyId = user?.familyId ?? "mock-family-1";
  const tripId = params.id as string;

  useEffect(() => {
    Promise.all([
      service.getTripById(familyId, tripId),
      service.getTripDays(familyId, tripId),
      service.getPackingItems(familyId, tripId),
    ]).then(([t, d, p]) => { setTrip(t); setDays(d); setPackingItems(p); }).finally(() => setIsLoading(false));
  }, [service, familyId, tripId]);

  const handleAddActivity = async (dayId: string, category: ActivityCategory, title: string, time: string) => {
    if (!title) return;
    try {
      const act = await service.addActivity(familyId, tripId, dayId, {
        title, description: "", time: time || null, location: null, category,
      });
      setDays((prev) => prev.map((d) => d.id === dayId ? { ...d, activities: [...d.activities, act] } : d));
      showToast("success", "Actividad agregada");
    } catch { showToast("error", "Error"); }
  };

  const handleDeleteActivity = async (dayId: string, activityId: string) => {
    try {
      await service.deleteActivity(familyId, tripId, dayId, activityId);
      setDays((prev) => prev.map((d) => d.id === dayId ? { ...d, activities: d.activities.filter((a) => a.id !== activityId) } : d));
    } catch { showToast("error", "Error"); }
  };

  const handleAddItem = async (name: string, category: PackingCategory) => {
    if (!name) return;
    try {
      const item = await service.createPackingItem(familyId, tripId, { name, quantity: 1, category, assignedTo: null });
      setPackingItems((prev) => [...prev, item]);
      showToast("success", "Item agregado");
    } catch { showToast("error", "Error"); }
  };

  const handleTogglePacked = async (itemId: string) => {
    try {
      const updated = await service.togglePacked(familyId, tripId, itemId);
      setPackingItems((prev) => prev.map((i) => i.id === itemId ? updated : i));
    } catch { showToast("error", "Error"); }
  };

  const handleDeleteItem = async (itemId: string) => {
    try {
      await service.deletePackingItem(familyId, tripId, itemId);
      setPackingItems((prev) => prev.filter((i) => i.id !== itemId));
    } catch { showToast("error", "Error"); }
  };

  const format = (n: number) => `₡${n.toLocaleString("es-CR")}`;

  if (isLoading) return <div className="text-center py-20"><div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" /></div>;
  if (!trip) return <div className="text-center py-20"><p className="text-soft-gray">Viaje no encontrado</p><Button variant="ghost" onClick={() => router.back()} className="mt-4">Volver</Button></div>;

  const packedCount = packingItems.filter((i) => i.packed).length;
  const expenseRatio = trip.budget > 0 ? Math.round((trip.expenses / trip.budget) * 100) : 0;

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <button onClick={() => router.back()} className="flex items-center gap-2 text-sm text-soft-gray hover:text-soft-black"><ArrowLeft className="h-4 w-4" /> Viajes</button>

      <div className="rounded-xl border border-soft-gray/10 bg-warm-white p-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="font-playfair text-2xl font-bold text-soft-black">{trip.destination}</h1>
            <Badge variant={statusColors[trip.status]} className="mt-2">{TRIP_STATUS_LABELS[trip.status]}</Badge>
          </div>
          <div className="text-right text-sm space-y-1">
            <span className="flex items-center gap-1 text-soft-gray"><Calendar className="h-3.5 w-3.5" /> {new Date(trip.startDate).toLocaleDateString("es-CR", { day: "numeric", month: "short" })} — {new Date(trip.endDate).toLocaleDateString("es-CR", { day: "numeric", month: "short", year: "numeric" })}</span>
            <span className="flex items-center gap-1 text-soft-gray"><MapPin className="h-3.5 w-3.5" /> {trip.dayCount} días</span>
          </div>
        </div>
        <p className="mt-3 text-sm text-soft-gray">{trip.description}</p>
        <div className="mt-4 flex items-center gap-6">
          <div>
            <p className="text-xs text-soft-gray">Presupuesto</p>
            <p className="text-lg font-bold text-soft-black">{format(trip.budget)}</p>
          </div>
          <div>
            <p className="text-xs text-soft-gray">Gastado</p>
            <p className="text-lg font-bold text-soft-black">{format(trip.expenses)}</p>
          </div>
        </div>
        {trip.budget > 0 && (
          <div className="mt-3">
            <div className="flex justify-between text-xs mb-1"><span className="text-soft-gray">Ejecutado</span><span className="font-medium">{expenseRatio}%</span></div>
            <div className="h-2 rounded-full bg-soft-gray/10"><div className={cn("h-full rounded-full", expenseRatio > 90 ? "bg-danger" : expenseRatio > 70 ? "bg-warning" : "bg-success")} style={{ width: `${Math.min(expenseRatio, 100)}%` }} /></div>
          </div>
        )}
      </div>

      <div className="flex gap-1 rounded-xl bg-soft-gray/5 p-1">
        {(["itinerario", "equipaje"] as Tab[]).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={cn("flex-1 rounded-lg py-2 text-sm font-medium transition-colors", tab === t ? "bg-warm-white text-soft-black shadow-sm" : "text-soft-gray hover:text-soft-black")}>
            {t === "itinerario" ? "Itinerario" : `Equipaje (${packedCount}/${packingItems.length})`}
          </button>
        ))}
      </div>

      {tab === "itinerario" ? (
        days.length === 0 ? (
          <div className="text-center py-12"><Calendar className="mx-auto h-10 w-10 text-soft-gray-light" /><p className="mt-3 text-soft-gray">Sin días planificados</p></div>
        ) : (
          <div className="space-y-6">
            {days.map((day) => (
              <div key={day.id} className="rounded-xl border border-soft-gray/10 bg-warm-white p-5">
                <h3 className="font-playfair font-semibold text-soft-black flex items-center gap-2">
                  Día {day.day}
                  <span className="text-sm font-normal text-soft-gray">{new Date(day.date).toLocaleDateString("es-CR", { weekday: "long", day: "numeric", month: "short" })}</span>
                </h3>
                <div className="mt-4 space-y-2">
                  {day.activities.length === 0 && <p className="text-sm text-soft-gray-light italic">Sin actividades aún</p>}
                  {day.activities.map((act) => {
                    const cat = ACTIVITY_CATEGORIES.find((c) => c.value === act.category);
                    return (
                      <div key={act.id} className="flex items-start gap-3 rounded-lg border border-soft-gray/5 bg-soft-gray/[0.02] p-3 group">
                        <span className="text-sm mt-0.5">{cat?.emoji}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-soft-black">{act.title}</p>
                          <div className="flex items-center gap-3 mt-0.5">
                            {act.time && <span className="text-xs text-soft-gray flex items-center gap-1"><Clock className="h-3 w-3" />{act.time}</span>}
                            {act.location && <span className="text-xs text-soft-gray flex items-center gap-1"><Navigation className="h-3 w-3" />{act.location}</span>}
                            <span className="text-xs text-soft-gray-light">{cat?.label}</span>
                          </div>
                        </div>
                        <button onClick={() => handleDeleteActivity(day.id, act.id)} className="text-soft-gray-light hover:text-danger opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 className="h-3.5 w-3.5" /></button>
                      </div>
                    );
                  })}
                </div>
                <AddActivityForm dayId={day.id} onAdd={(cat, title, time) => handleAddActivity(day.id, cat, title, time)} />
              </div>
            ))}
          </div>
        )
      ) : (
        <div className="space-y-6">
          <AddPackingItemForm onAdd={(name, cat) => handleAddItem(name, cat)} />
          {PACKING_CATEGORIES.map((cat) => {
            const items = packingItems.filter((i) => i.category === cat.value);
            if (items.length === 0) return null;
            return (
              <div key={cat.value}>
                <h3 className="font-playfair font-semibold text-soft-black text-sm mb-2 flex items-center gap-2">{cat.emoji} {cat.label}</h3>
                <div className="space-y-1.5">
                  {items.map((item) => (
                    <div key={item.id} className={cn("flex items-center gap-3 rounded-lg border border-soft-gray/5 p-3 group", item.packed && "opacity-60")}>
                      <button onClick={() => handleTogglePacked(item.id)} className="shrink-0">{item.packed ? <CheckCircle2 className="h-5 w-5 text-success" /> : <Circle className="h-5 w-5 text-soft-gray-light hover:text-primary" />}</button>
                      <div className="flex-1">
                        <p className={cn("text-sm font-medium", item.packed && "line-through text-soft-gray")}>{item.name} {item.quantity > 1 && <span className="text-xs text-soft-gray-light">×{item.quantity}</span>}</p>
                        {item.assignedTo && <p className="text-xs text-soft-gray flex items-center gap-1"><User className="h-3 w-3" />{item.assignedTo === "mock-user" ? "Papá" : item.assignedTo === "user-mama" ? "María" : item.assignedTo}</p>}
                      </div>
                      <button onClick={() => handleDeleteItem(item.id)} className="text-soft-gray-light hover:text-danger opacity-0 group-hover:opacity-100"><Trash2 className="h-3.5 w-3.5" /></button>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
          {packingItems.length === 0 && (
            <div className="text-center py-12"><Package className="mx-auto h-10 w-10 text-soft-gray-light" /><p className="mt-3 text-soft-gray">Sin items en la lista de equipaje</p></div>
          )}
        </div>
      )}
    </div>
  );
}

function AddActivityForm({ dayId, onAdd }: { dayId: string; onAdd: (cat: ActivityCategory, title: string, time: string) => void }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("");
  const [category, setCategory] = useState<ActivityCategory>("activity");

  const handleSubmit = () => {
    if (!title.trim()) return;
    onAdd(category, title.trim(), time);
    setTitle(""); setTime(""); setOpen(false);
  };

  if (!open) return (
    <button onClick={() => setOpen(true)} className="mt-4 flex items-center gap-2 text-sm text-soft-gray hover:text-primary transition-colors">
      <Plus className="h-4 w-4" /> Agregar actividad
    </button>
  );

  return (
    <div className="mt-4 space-y-3 border-t border-soft-gray/10 pt-4">
      <div className="flex flex-wrap gap-1.5">
        {ACTIVITY_CATEGORIES.map((cat) => (
          <button key={cat.value} onClick={() => setCategory(cat.value)} className={cn("rounded-full px-3 py-1 text-xs font-medium transition-colors", category === cat.value ? "bg-primary text-white" : "bg-soft-gray/5 text-soft-gray hover:bg-soft-gray/10")}>
            {cat.emoji} {cat.label}
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Nombre de la actividad" className="flex-1 rounded-lg border border-soft-gray/20 px-3 py-2 text-sm" />
        <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="w-32 rounded-lg border border-soft-gray/20 px-3 py-2 text-sm" />
      </div>
      <div className="flex gap-2"><Button variant="ghost" size="sm" onClick={() => setOpen(false)}>Cancelar</Button><Button size="sm" onClick={handleSubmit}>Agregar</Button></div>
    </div>
  );
}

function AddPackingItemForm({ onAdd }: { onAdd: (name: string, cat: PackingCategory) => void }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [category, setCategory] = useState<PackingCategory>("clothing");

  const handleSubmit = () => {
    if (!name.trim()) return;
    onAdd(name.trim(), category);
    setName(""); setOpen(false);
  };

  if (!open) return (
    <Button variant="ghost" size="sm" onClick={() => setOpen(true)} className="w-full justify-center border border-dashed border-soft-gray/20 rounded-xl py-4">
      <Plus className="mr-1.5 h-4 w-4" /> Agregar al equipaje
    </Button>
  );

  return (
    <div className="rounded-xl border border-soft-gray/10 bg-warm-white p-5 space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {PACKING_CATEGORIES.map((cat) => (
          <button key={cat.value} onClick={() => setCategory(cat.value)} className={cn("rounded-full px-3 py-1 text-xs font-medium transition-colors", category === cat.value ? "bg-primary text-white" : "bg-soft-gray/5 text-soft-gray hover:bg-soft-gray/10")}>
            {cat.emoji} {cat.label}
          </button>
        ))}
      </div>
      <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Nombre del item (ej: Toallas de playa)" className="w-full rounded-lg border border-soft-gray/20 px-3 py-2 text-sm" />
      <div className="flex gap-2"><Button variant="ghost" size="sm" onClick={() => setOpen(false)}>Cancelar</Button><Button size="sm" onClick={handleSubmit}>Agregar</Button></div>
    </div>
  );
}
