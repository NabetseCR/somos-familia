// ─── Budgets Page ───────────────────────────────────────────────────

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import { useFirebase } from "@/lib/services/context";
import { useAuthStore } from "@/stores/auth-store";
import { useToast } from "@/components/shared/toast";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { cn } from "@/lib/utils";
import type { Budget } from "@/types/finance";
import { EXPENSE_CATEGORIES } from "@/types/finance";

export default function PresupuestosPage() {
  const router = useRouter();
  const service = useFirebase();
  const { user } = useAuthStore();
  const { showToast } = useToast();
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [delBudget, setDelBudget] = useState<Budget | null>(null);
  const [form, setForm] = useState({ category: "food", limit: "" });
  const month = new Date().toISOString().slice(0, 7);

  const familyId = user?.familyId ?? "mock-family-1";
  const format = (n: number) => `₡${n.toLocaleString("es-CR")}`;

  useEffect(() => {
    service.getBudgets(familyId, month).then(setBudgets).finally(() => setIsLoading(false));
  }, [service, familyId, month]);

  const handleCreate = async () => {
    if (!form.limit) return;
    try {
      const b = await service.createBudget(familyId, { familyId, month, category: form.category as Budget["category"], limit: Number(form.limit) });
      setBudgets((prev) => [...prev, b]);
      setForm({ category: "food", limit: "" });
      setShowForm(false);
      showToast("success", "Presupuesto creado");
    } catch { showToast("error", "Error al crear"); }
  };

  const handleDelete = async () => {
    if (!delBudget) return;
    try { await service.deleteBudget(familyId, delBudget.id); setBudgets((prev) => prev.filter((b) => b.id !== delBudget.id)); showToast("success", "Eliminado"); } catch { showToast("error", "Error"); }
  };

  return (
    <div className="space-y-6 max-w-xl">
      <button onClick={() => router.back()} className="flex items-center gap-2 text-sm text-soft-gray hover:text-soft-black"><ArrowLeft className="h-4 w-4" /> Finanzas</button>
      <div className="flex items-center justify-between"><h1 className="font-playfair text-2xl font-bold text-soft-black">Presupuestos</h1><Button size="sm" onClick={() => setShowForm(true)}><Plus className="mr-1 h-4 w-4" /> Nuevo</Button></div>

      {showForm && (
        <div className="rounded-xl border border-soft-gray/10 bg-warm-white p-5 space-y-4">
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full rounded-lg border border-soft-gray/20 px-3 py-2 text-sm">{EXPENSE_CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.emoji} {c.label}</option>)}</select>
          <input type="number" value={form.limit} onChange={(e) => setForm({ ...form, limit: e.target.value })} placeholder="Límite mensual" className="w-full rounded-lg border border-soft-gray/20 px-3 py-2 text-sm" />
          <div className="flex gap-2"><Button variant="ghost" onClick={() => setShowForm(false)}>Cancelar</Button><Button onClick={handleCreate}>Crear</Button></div>
        </div>
      )}

      <p className="text-sm text-soft-gray">{new Date(month + "-01").toLocaleDateString("es-CR", { month: "long", year: "numeric" })}</p>

      {isLoading ? <div className="space-y-3">{[...Array(3)].map((_, i) => <div key={i} className="animate-pulse h-20 rounded-xl bg-soft-gray/10" />)}</div> : budgets.length === 0 ? (
        <div className="text-center py-16"><p className="text-soft-gray">Sin presupuestos este mes</p></div>
      ) : (
        <div className="space-y-3">
          {budgets.map((b) => {
            const cat = EXPENSE_CATEGORIES.find((c) => c.value === b.category);
            const pct = b.limit > 0 ? Math.round((b.spent / b.limit) * 100) : 0;
            return (
              <div key={b.id} className="rounded-xl border border-soft-gray/10 bg-warm-white p-4">
                <div className="flex justify-between mb-2"><span className="text-sm font-medium text-soft-black">{cat?.emoji} {cat?.label}</span><span className="text-sm text-soft-black font-medium">{format(b.spent)} / {format(b.limit)}</span></div>
                <div className="h-2.5 rounded-full bg-soft-gray/10"><div className={cn("h-full rounded-full", pct > 100 ? "bg-danger" : pct > 80 ? "bg-warning" : "bg-success")} style={{ width: `${Math.min(pct, 100)}%` }} /></div>
                <div className="flex justify-between mt-2"><span className="text-xs text-soft-gray-light">{pct}% utilizado</span><button onClick={() => setDelBudget(b)} className="text-soft-gray-light hover:text-danger"><Trash2 className="h-3.5 w-3.5" /></button></div>
              </div>
            );
          })}
        </div>
      )}
      <ConfirmDialog open={!!delBudget} onClose={() => setDelBudget(null)} onConfirm={handleDelete} title="Eliminar presupuesto" description="¿Eliminar este presupuesto?" />
    </div>
  );
}
