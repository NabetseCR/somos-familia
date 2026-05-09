// ─── Projects List Page ─────────────────────────────────────────────

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Target, Plus, Clock, CheckCircle2 } from "lucide-react";
import { useFirebase } from "@/lib/services/context";
import { useAuthStore } from "@/stores/auth-store";
import { useToast } from "@/components/shared/toast";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Project } from "@/types/project";

const statusColors: Record<string, "success" | "warning" | "default"> = { active: "success", completed: "default", "on-hold": "warning" };
const statusLabels: Record<string, string> = { active: "Activo", completed: "Completado", "on-hold": "En pausa" };

export default function ProyectosPage() {
  const service = useFirebase();
  const { user } = useAuthStore();
  const { showToast } = useToast();
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", deadline: "" });

  const familyId = user?.familyId ?? "mock-family-1";

  useEffect(() => {
    service.getProjects(familyId).then(setProjects).finally(() => setIsLoading(false));
  }, [service, familyId]);

  const handleCreate = async () => {
    if (!form.name) return;
    try {
      const p = await service.createProject(familyId, { familyId, name: form.name, description: form.description, deadline: form.deadline || null });
      setProjects((prev) => [...prev, p]);
      setForm({ name: "", description: "", deadline: "" });
      setShowForm(false);
      showToast("success", "Proyecto creado");
    } catch { showToast("error", "Error"); }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Proyectos Familiares" description="Organicen metas y proyectos juntos" actions={<Button size="sm" onClick={() => setShowForm(true)}><Plus className="mr-1.5 h-4 w-4" /> Nuevo proyecto</Button>} />

      {showForm && (
        <div className="rounded-xl border border-soft-gray/10 bg-warm-white p-5 space-y-4 max-w-md">
          <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nombre del proyecto" className="w-full rounded-lg border border-soft-gray/20 px-3 py-2 text-sm" />
          <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Descripción" rows={2} className="w-full rounded-lg border border-soft-gray/20 px-3 py-2 text-sm resize-none" />
          <input type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} className="w-full rounded-lg border border-soft-gray/20 px-3 py-2 text-sm" />
          <div className="flex gap-2"><Button variant="ghost" onClick={() => setShowForm(false)}>Cancelar</Button><Button onClick={handleCreate}>Crear proyecto</Button></div>
        </div>
      )}

      {isLoading ? <div className="grid gap-4 sm:grid-cols-2">{[...Array(4)].map((_, i) => <div key={i} className="animate-pulse h-40 rounded-xl bg-soft-gray/10" />)}</div> : projects.length === 0 ? (
        <div className="text-center py-16"><Target className="mx-auto h-12 w-12 text-soft-gray-light" /><p className="mt-4 text-soft-gray">Sin proyectos aún. ¡Creá el primero!</p></div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {projects.map((proj) => (
            <Link key={proj.id} href={`/proyectos/${proj.id}`} className="rounded-xl border border-soft-gray/10 bg-warm-white p-5 hover:border-primary/20 transition-colors">
              <div className="flex items-start justify-between"><h3 className="font-playfair font-semibold text-soft-black">{proj.name}</h3><Badge variant={statusColors[proj.status]}>{statusLabels[proj.status]}</Badge></div>
              <p className="mt-2 text-sm text-soft-gray line-clamp-2">{proj.description}</p>
              <div className="mt-4 space-y-2">
                <div className="flex justify-between text-xs"><span className="text-soft-gray">Progreso</span><span className="font-medium text-soft-black">{proj.progress}%</span></div>
                <div className="h-2 rounded-full bg-soft-gray/10"><div className="h-full rounded-full bg-primary" style={{ width: `${proj.progress}%` }} /></div>
              </div>
              <div className="mt-3 flex items-center gap-4 text-xs text-soft-gray-light">
                <span className="flex items-center gap-1"><CheckCircle2 className="h-3 w-3" /> {proj.completedTaskCount}/{proj.taskCount}</span>
                {proj.deadline && <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {new Date(proj.deadline).toLocaleDateString("es-CR")}</span>}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
