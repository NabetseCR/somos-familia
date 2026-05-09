// ─── Transactions Page ──────────────────────────────────────────────

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Plus, Trash2, TrendingUp, TrendingDown, Wallet } from "lucide-react";
import { useFirebase } from "@/lib/services/context";
import { useAuthStore } from "@/stores/auth-store";
import { useToast } from "@/components/shared/toast";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { cn } from "@/lib/utils";
import type { Transaction, TransactionType } from "@/types/finance";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "@/types/finance";

export default function TransaccionesPage() {
  const router = useRouter();
  const service = useFirebase();
  const { user } = useAuthStore();
  const { showToast } = useToast();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [deleteTx, setDeleteTx] = useState<Transaction | null>(null);
  const [form, setForm] = useState({ amount: "", type: "expense" as TransactionType, category: "food", description: "", date: new Date().toISOString().slice(0, 10) });

  const familyId = user?.familyId ?? "mock-family-1";
  const format = (n: number) => `₡${n.toLocaleString("es-CR")}`;

  useEffect(() => {
    service.getTransactions(familyId).then(setTransactions).finally(() => setIsLoading(false));
  }, [service, familyId]);

  const handleCreate = async () => {
    if (!form.amount || !form.description) return;
    try {
      const tx = await service.createTransaction(familyId, { familyId, amount: Number(form.amount), type: form.type, category: form.category as Transaction["category"], description: form.description, date: form.date });
      setTransactions((prev) => [tx, ...prev]);
      setForm({ amount: "", type: "expense", category: "food", description: "", date: new Date().toISOString().slice(0, 10) });
      setShowForm(false);
      showToast("success", "Transacción registrada");
    } catch { showToast("error", "Error al registrar"); }
  };

  const handleDelete = async () => {
    if (!deleteTx) return;
    try {
      await service.deleteTransaction(familyId, deleteTx.id);
      setTransactions((prev) => prev.filter((t) => t.id !== deleteTx.id));
      showToast("success", "Transacción eliminada");
    } catch { showToast("error", "Error al eliminar"); }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <button onClick={() => router.back()} className="flex items-center gap-2 text-sm text-soft-gray hover:text-soft-black"><ArrowLeft className="h-4 w-4" /> Finanzas</button>
      <div className="flex items-center justify-between"><h1 className="font-playfair text-2xl font-bold text-soft-black">Transacciones</h1><Button size="sm" onClick={() => setShowForm(true)}><Plus className="mr-1 h-4 w-4" /> Nueva</Button></div>

      {showForm && (
        <div className="rounded-xl border border-soft-gray/10 bg-warm-white p-5 space-y-4">
          <div className="flex gap-2"><Button variant={form.type === "expense" ? "danger" : "default"} size="sm" onClick={() => setForm({ ...form, type: "expense" })}>Gasto</Button><Button variant={form.type === "income" ? "default" : "ghost"} size="sm" onClick={() => setForm({ ...form, type: "income" })}>Ingreso</Button></div>
          <input type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="Monto" className="w-full rounded-lg border border-soft-gray/20 px-3 py-2 text-sm" />
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full rounded-lg border border-soft-gray/20 px-3 py-2 text-sm">
            {(form.type === "expense" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES).map((c) => <option key={c.value} value={c.value}>{c.emoji} {c.label}</option>)}
          </select>
          <input type="text" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Descripción" className="w-full rounded-lg border border-soft-gray/20 px-3 py-2 text-sm" />
          <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="w-full rounded-lg border border-soft-gray/20 px-3 py-2 text-sm" />
          <div className="flex gap-2"><Button variant="ghost" onClick={() => setShowForm(false)}>Cancelar</Button><Button onClick={handleCreate}>Registrar</Button></div>
        </div>
      )}

      {isLoading ? <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="animate-pulse h-16 rounded-xl bg-soft-gray/10" />)}</div> : transactions.length === 0 ? (
        <div className="text-center py-16"><Wallet className="mx-auto h-12 w-12 text-soft-gray-light" /><p className="mt-4 text-soft-gray">Sin transacciones</p></div>
      ) : (
        <div className="space-y-2">
          {transactions.map((tx) => {
            const cat = (tx.type === "expense" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES).find((c) => c.value === tx.category);
            return (
              <div key={tx.id} className="flex items-center gap-4 rounded-xl border border-soft-gray/10 bg-warm-white p-4">
                <div className={cn("flex h-10 w-10 items-center justify-center rounded-lg", tx.type === "income" ? "bg-success/10 text-success" : "bg-danger/10 text-danger")}>{tx.type === "income" ? <TrendingUp className="h-5 w-5" /> : <TrendingDown className="h-5 w-5" />}</div>
                <div className="flex-1 min-w-0"><p className="text-sm font-medium text-soft-black truncate">{tx.description}</p><p className="text-xs text-soft-gray">{cat?.emoji} {cat?.label} · {new Date(tx.date).toLocaleDateString("es-CR")}</p></div>
                <p className={cn("text-sm font-bold", tx.type === "income" ? "text-success" : "text-danger")}>{tx.type === "income" ? "+" : "-"}{format(tx.amount)}</p>
                <button onClick={() => setDeleteTx(tx)} className="text-soft-gray-light hover:text-danger"><Trash2 className="h-4 w-4" /></button>
              </div>
            );
          })}
        </div>
      )}
      <ConfirmDialog open={!!deleteTx} onClose={() => setDeleteTx(null)} onConfirm={handleDelete} title="Eliminar transacción" description={`¿Eliminar "${deleteTx?.description}"?`} />
    </div>
  );
}
