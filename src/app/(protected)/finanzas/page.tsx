// ─── Finance Dashboard ──────────────────────────────────────────────

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Wallet, TrendingUp, TrendingDown, PiggyBank, Target, ArrowRight, Plus } from "lucide-react";
import { useFirebase } from "@/lib/services/context";
import { useAuthStore } from "@/stores/auth-store";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { FinanceSummary, SavingsGoal } from "@/types/finance";
import { GOAL_CATEGORIES } from "@/types/finance";

export default function FinanzasPage() {
  const service = useFirebase();
  const { user } = useAuthStore();
  const [summary, setSummary] = useState<FinanceSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const familyId = user?.familyId ?? "mock-family-1";

  useEffect(() => {
    service.getFinanceSummary(familyId).then(setSummary).finally(() => setIsLoading(false));
  }, [service, familyId]);

  const format = (n: number) => `₡${n.toLocaleString("es-CR")}`;

  if (isLoading) return <div className="space-y-6">{[...Array(4)].map((_, i) => <div key={i} className="animate-pulse h-24 rounded-xl bg-soft-gray/10" />)}</div>;

  const income = summary?.totalIncome ?? 0;
  const expense = summary?.totalExpense ?? 0;
  const balance = summary?.balance ?? 0;
  const ratio = income > 0 ? Math.round((expense / income) * 100) : 0;

  return (
    <div className="space-y-6">
      <PageHeader title="Finanzas Familiares" description="Administrá ingresos, gastos, presupuestos y metas" actions={<Link href="/finanzas/transacciones"><Button size="sm"><Plus className="mr-1.5 h-4 w-4" />Transacciones</Button></Link>} />

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-soft-gray/10 bg-warm-white p-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success/10 text-success"><TrendingUp className="h-5 w-5" /></div>
          <p className="mt-3 text-sm text-soft-gray">Ingresos</p>
          <p className="text-2xl font-bold text-soft-black">{format(income)}</p>
        </div>
        <div className="rounded-xl border border-soft-gray/10 bg-warm-white p-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-danger/10 text-danger"><TrendingDown className="h-5 w-5" /></div>
          <p className="mt-3 text-sm text-soft-gray">Gastos</p>
          <p className="text-2xl font-bold text-soft-black">{format(expense)}</p>
        </div>
        <div className="rounded-xl border border-soft-gray/10 bg-warm-white p-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-info/10 text-info"><Wallet className="h-5 w-5" /></div>
          <p className="mt-3 text-sm text-soft-gray">Balance</p>
          <p className={cn("text-2xl font-bold", balance >= 0 ? "text-success" : "text-danger")}>{format(balance)}</p>
        </div>
      </div>

      {income > 0 && (
        <div className="rounded-xl border border-soft-gray/10 bg-warm-white p-5">
          <div className="flex justify-between mb-2"><span className="text-sm text-soft-gray">Gasto vs Ingreso</span><span className="text-sm font-medium text-soft-black">{ratio}%</span></div>
          <div className="h-3 rounded-full bg-soft-gray/10 overflow-hidden">
            <div className={cn("h-full rounded-full transition-all", ratio > 90 ? "bg-danger" : ratio > 70 ? "bg-warning" : "bg-success")} style={{ width: `${Math.min(ratio, 100)}%` }} />
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Link href="/finanzas/presupuestos" className="rounded-xl border border-soft-gray/10 bg-warm-white p-5 hover:border-primary/20 transition-colors">
          <div className="flex items-center justify-between"><h3 className="font-playfair font-semibold text-soft-black">Presupuestos</h3><ArrowRight className="h-4 w-4 text-soft-gray-light" /></div>
          <div className="mt-4 space-y-3">
            {(summary?.budgets ?? []).slice(0, 3).map((b) => (
              <div key={b.id}>
                <div className="flex justify-between text-sm"><span className="text-soft-gray">{b.category}</span><span className="text-soft-black font-medium">{format(b.spent)} / {format(b.limit)}</span></div>
                <div className="mt-1 h-2 rounded-full bg-soft-gray/10"><div className={cn("h-full rounded-full", b.spent > b.limit ? "bg-danger" : b.spent > b.limit * 0.8 ? "bg-warning" : "bg-success")} style={{ width: `${Math.min((b.spent / b.limit) * 100, 100)}%` }} /></div>
              </div>
            ))}
          </div>
        </Link>

        <Link href="/finanzas/metas" className="rounded-xl border border-soft-gray/10 bg-warm-white p-5 hover:border-primary/20 transition-colors">
          <div className="flex items-center justify-between"><h3 className="font-playfair font-semibold text-soft-black">Metas de Ahorro</h3><ArrowRight className="h-4 w-4 text-soft-gray-light" /></div>
          <div className="mt-4 space-y-3">
            {(summary?.savingsGoals ?? []).slice(0, 3).map((goal) => {
              const pct = Math.round((goal.currentAmount / goal.targetAmount) * 100);
              return (
                <div key={goal.id}>
                  <div className="flex justify-between text-sm"><span className="text-soft-gray">{GOAL_CATEGORIES.find((c) => c.value === goal.category)?.emoji} {goal.name}</span><span className="text-soft-black font-medium">{pct}%</span></div>
                  <div className="mt-1 h-2 rounded-full bg-soft-gray/10"><div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} /></div>
                  <p className="mt-0.5 text-xs text-soft-gray-light">{format(goal.currentAmount)} de {format(goal.targetAmount)}</p>
                </div>
              );
            })}
          </div>
        </Link>
      </div>
    </div>
  );
}
