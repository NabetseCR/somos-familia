// ─── Project Types ──────────────────────────────────────────────────

export type ProjectStatus = "active" | "completed" | "on-hold";
export type TaskStatus = "pending" | "in-progress" | "completed";

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  active: "Activo",
  completed: "Completado",
  "on-hold": "En pausa",
};

export interface Project {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  deadline: string | null;
  progress: number;
  createdBy: string;
  memberCount: number;
  taskCount: number;
  completedTaskCount: number;
  createdAt: string;
}

export interface ProjectTask {
  id: string;
  projectId: string;
  title: string;
  description: string;
  assigneeId: string | null;
  assigneeName: string | null;
  status: TaskStatus;
  dueDate: string | null;
  completedAt: string | null;
  order: number;
  createdAt: string;
}

export interface CreateProjectInput {
  familyId: string;
  name: string;
  description: string;
  deadline: string | null;
}

export interface CreateTaskInput {
  familyId: string;
  projectId: string;
  title: string;
  description: string;
  assigneeId: string | null;
  dueDate: string | null;
}

export interface UpdateTaskInput {
  title?: string;
  status?: TaskStatus;
  assigneeId?: string | null;
  dueDate?: string | null;
  completedAt?: string | null;
}
