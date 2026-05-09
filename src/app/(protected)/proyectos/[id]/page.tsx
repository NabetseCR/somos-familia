// ─── Project Detail Page ────────────────────────────────────────────

"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Plus, CheckCircle2, Circle, Clock, Trash2, User } from "lucide-react";
import { useFirebase } from "@/lib/services/context";
import { useAuthStore } from "@/stores/auth-store";
import { useToast } from "@/components/shared/toast";
import { useFeedStore } from "@/stores/feed-store";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Project, ProjectTask } from "@/types/project";

const statusLabels: Record<string, string> = { active: "Activo", completed: "Completado", "on-hold": "En pausa" };
const statusColors: Record<string, "success" | "warning" | "default"> = { active: "success", completed: "default", "on-hold": "warning" };

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const service = useFirebase();
  const { user } = useAuthStore();
  const { showToast } = useToast();
  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<ProjectTask[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [taskForm, setTaskForm] = useState({ title: "", description: "", assigneeId: "", dueDate: "" });

  const familyId = user?.familyId ?? "mock-family-1";
  const projectId = params.id as string;

  useEffect(() => {
    Promise.all([
      service.getProjectById(familyId, projectId),
      service.getTasks(familyId, projectId),
    ]).then(([p, t]) => { setProject(p); setTasks(t); }).finally(() => setIsLoading(false));
  }, [service, familyId, projectId]);

  const handleToggleTask = async (task: ProjectTask) => {
    const newStatus = task.status === "completed" ? "pending" : "completed";
    try {
      const updated = await service.updateTask(familyId, projectId, task.id, { status: newStatus });
      setTasks((prev) => prev.map((t) => t.id === task.id ? updated : t));
      if (project) {
        const p = await service.getProjectById(familyId, projectId);
        if (p) setProject(p);
      }
    } catch { showToast("error", "Error al actualizar"); }
  };

  const handleCreateTask = async () => {
    if (!taskForm.title) return;
    try {
      const t = await service.createTask(familyId, { familyId, projectId, title: taskForm.title, description: taskForm.description, assigneeId: taskForm.assigneeId || null, dueDate: taskForm.dueDate || null });
      setTasks((prev) => [...prev, t]);
      setTaskForm({ title: "", description: "", assigneeId: "", dueDate: "" });
      setShowTaskForm(false);
      if (project) {
        const p = await service.getProjectById(familyId, projectId);
        if (p) setProject(p);
      }
      showToast("success", "Tarea creada");
    } catch { showToast("error", "Error"); }
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
      await service.deleteTask(familyId, projectId, taskId);
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
      if (project) {
        const p = await service.getProjectById(familyId, projectId);
        if (p) setProject(p);
      }
    } catch { showToast("error", "Error"); }
  };

  if (isLoading) return <div className="text-center py-20"><div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" /></div>;
  if (!project) return <div className="text-center py-20"><p className="text-soft-gray">Proyecto no encontrado</p><Button variant="ghost" onClick={() => router.back()} className="mt-4">Volver</Button></div>;

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <button onClick={() => router.back()} className="flex items-center gap-2 text-sm text-soft-gray hover:text-soft-black"><ArrowLeft className="h-4 w-4" /> Proyectos</button>
      <div className="rounded-xl border border-soft-gray/10 bg-warm-white p-6">
        <div className="flex items-start justify-between"><div><h1 className="font-playfair text-2xl font-bold text-soft-black">{project.name}</h1><Badge variant={statusColors[project.status]} className="mt-2">{statusLabels[project.status]}</Badge></div>
        {project.deadline && <span className="flex items-center gap-1 text-sm text-soft-gray"><Clock className="h-4 w-4" />{new Date(project.deadline).toLocaleDateString("es-CR")}</span>}</div>
        <p className="mt-3 text-sm text-soft-gray">{project.description}</p>
        <div className="mt-4 space-y-1"><div className="flex justify-between text-sm"><span className="text-soft-gray">Progreso</span><span className="font-medium">{project.progress}%</span></div>
        <div className="h-2.5 rounded-full bg-soft-gray/10"><div className="h-full rounded-full bg-primary" style={{ width: `${project.progress}%` }} /></div></div>
        <p className="mt-2 text-xs text-soft-gray-light">{project.completedTaskCount} de {project.taskCount} tareas completadas</p>
      </div>

      <div className="flex items-center justify-between"><h2 className="font-playfair text-lg font-semibold text-soft-black">Tareas</h2><Button size="sm" onClick={() => setShowTaskForm(true)}><Plus className="mr-1 h-4 w-4" /> Agregar</Button></div>

      {showTaskForm && (
        <div className="rounded-xl border border-soft-gray/10 bg-warm-white p-5 space-y-4">
          <input type="text" value={taskForm.title} onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })} placeholder="Título de la tarea" className="w-full rounded-lg border border-soft-gray/20 px-3 py-2 text-sm" />
          <textarea value={taskForm.description} onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })} placeholder="Descripción" rows={2} className="w-full rounded-lg border border-soft-gray/20 px-3 py-2 text-sm resize-none" />
          <input type="date" value={taskForm.dueDate} onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })} className="w-full rounded-lg border border-soft-gray/20 px-3 py-2 text-sm" />
          <div className="flex gap-2"><Button variant="ghost" onClick={() => setShowTaskForm(false)}>Cancelar</Button><Button onClick={handleCreateTask}>Crear tarea</Button></div>
        </div>
      )}

      {tasks.length === 0 ? (
        <div className="text-center py-12"><CheckCircle2 className="mx-auto h-10 w-10 text-soft-gray-light" /><p className="mt-3 text-soft-gray">Sin tareas. ¡Agregá la primera!</p></div>
      ) : (
        <div className="space-y-2">
          {tasks.map((task) => (
            <div key={task.id} className={cn("flex items-center gap-3 rounded-xl border border-soft-gray/10 bg-warm-white p-4", task.status === "completed" && "opacity-70")}>
              <button onClick={() => handleToggleTask(task)} className="shrink-0">{task.status === "completed" ? <CheckCircle2 className="h-5 w-5 text-success" /> : <Circle className="h-5 w-5 text-soft-gray-light hover:text-primary" />}</button>
              <div className="flex-1 min-w-0">
                <p className={cn("text-sm font-medium", task.status === "completed" && "line-through text-soft-gray")}>{task.title}</p>
                <div className="flex items-center gap-3 mt-0.5">
                  {task.assigneeName && <span className="text-xs text-soft-gray flex items-center gap-1"><User className="h-3 w-3" />{task.assigneeName}</span>}
                  {task.dueDate && <span className="text-xs text-soft-gray-light flex items-center gap-1"><Clock className="h-3 w-3" />{new Date(task.dueDate).toLocaleDateString("es-CR")}</span>}
                </div>
              </div>
              <button onClick={() => handleDeleteTask(task.id)} className="text-soft-gray-light hover:text-danger opacity-0 group-hover:opacity-100"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
