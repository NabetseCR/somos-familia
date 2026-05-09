// ─── Savings Goals Page ─────────────────────────────────────────────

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
import type { SavingsGoal, SavingsGoalCategory } from "@/types/finance";
import { GOAL_CATEGORIES } from "@/types/finance";

export default function MetasPage() {
  const router = useRouter();
  const service = useFirebase();
  const { user } = useAuthStore();
  const { showToast } = useToast();
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [delGoal, setDelGoal] = useState<SavingsGoal | null>(null);
  const [form, setForm] = useState({ name: "", targetAmount: "", currentAmount: "0", deadline: "", category: "vacation" as SavingsGoalCategory });

  const familyId = user?.familyId ?? "mock-family-1";
  const format = (n: number) => `₡${n.toLocaleString("es-CR")}`;

  useEffect(() => {
    service.getSavingsGoals(familyId).then(setGoals).finally(() => setIsLoading(false));
  }, [service, familyId]);

  const handleCreate = async () => {
    if (!form.name || !form.targetAmount) return;
    try {
      const g = await service.createSavingsGoal(familyId, { familyId, name: form.name, targetAmount: Number(form.targetAmount), currentAmount: Number(form.currentAmount), deadline: form.deadline || null, category: form.category });
      setGoals((prev) => [...prev, g]);
      setForm({ name: "", targetAmount: "", currentAmount: "0", deadline: "", category: "vacation" });
      setShowForm(false);
      showToast("success", "Meta creada");
    } catch { showToast("error", "Error"); }
  };

  const handleDelete = async () => {
    if (!delGoal) return;
    try { await service.deleteSavingsGoal(familyId, delGoal.id); setGoals((prev) => prev.filter((g) => g.id !== delGoal.id)); showToast("success", "Eliminada"); } catch { showToast("error", "Error"); }
  };

  return (
    <div className="space-y-6 max-w-xl">
      <button onClick={() => router.back()} className="flex items-center gap-2 text-sm text-soft-gray hover:text-soft-black"><ArrowLeft className="h-4 w-4" /> Finanzas</button>
      <div className="flex items-center justify-between"><h1 className="font-playfair text-2xl font-bold text-soft-black">Metas de Ahorro</h1><Button size="sm" onClick={() => setShowForm(true)}><Plus className="mr-1 h-4 w-4" /> Nueva meta</Button></div>

      {showForm && (
        <div className="rounded-xl border border-soft-gray/10 bg-warm-white p-5 space-y-4">
          <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nombre de la meta" className="w-full rounded-lg border border-soft-gray/20 px-3 py-2 text-sm" />
          <input type="number" value={form.targetAmount} onChange={(e) => setForm({ ...form, targetAmount: e.target.value })} placeholder="Monto objetivo" className="w-full rounded-lg border border-soft-gray/20 px-3 py-2 text-sm" />
          <input type="number" value={form.currentAmount} onChange={(e) => setForm({ ...form, currentAmount: e.target.value })} placeholder="Monto actual" className="w-full rounded-lg border border-soft-gray/20 px-3 py-2 text-sm" />
          <input type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} className="w-full rounded-lg border border-soft-gray/20 px-3 py-2 text-sm" />
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as SavingsGoalCategory })} className="w-full rounded-lg border border-soft-gray/20 px-3 py-2 text-sm">{GOAL_CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.emoji} {c.label}</option>)}</select>
          <div className="flex gap-2"><Button variant="ghost" onClick={() => setShowForm(false)}>Cancelar</Button><Button onClick={handleCreate}>Crear</Button></div>
        </div>
      )}

      {isLoading ? <div className="space-y-3">{[...Array(3)].map((_, i) => <div key={i} className="animate-pulse h-24 rounded-xl bg-soft-gray/10" />)}</div> : goals.length === 0 ? (
        <div className="text-center py-16"><p className="text-soft-gray">Sin metas de ahorro</p></div>
      ) : (
        <div className="space-y-3">
          {goals.map((goal) => {
            const pct = Math.round((goal.currentAmount / goal.targetAmount) * 100);
            const cat = GOAL_CATEGORIES.find((c) => c.value === goal.category);
            return (
              <div key={goal.id} className="rounded-xl border border-soft-gray/10 bg-warm-white p-5">
                <div className="flex justify-between items-start"><div><h3 className="font-playfair font-semibold text-soft-black">{cat?.emoji} {goal.name}</h3><span className="text-xs text-soft-gray-light">{cat?.label}</span></div><button onClick={() => setDelGoal(goal)} className="text-soft-gray-light hover:text-danger"><Trash2 className="h-4 w-4" /></button></div>
                <div className="mt-3 space-y-1"><div className="flex justify-between text-sm"><span className="text-soft-black font-medium">{pct}%</span><span className="text-soft-gray">{format(goal.currentAmount)} de {format(goal.targetAmount)}</span></div>
                <div className="h-3 rounded-full bg-soft-gray/10"><div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} /></div></div>
                {goal.deadline && <p className="mt-2 text-xs text-soft-gray">Fecha límite: {new Date(goal.deadline).toLocaleDateString("es-CR")}</p>}
              </div>
            );
          })}
        </div>
      )}
      <ConfirmDialog open={!!delGoal} onClose={() => setDelGoal(null)} onConfirm={handleDelete} title="Eliminar meta" description="¿Eliminar esta meta de ahorro?" />
    </div>
  );
}
