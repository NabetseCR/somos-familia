// ─── MockFirebaseService ────────────────────────────────────────────
// In-memory implementation for local development. No Firebase required.

import type { IFirebaseService } from "./types";
import type { User, FamilyProfile, FamilyMember, FamilyRole } from "@/types/user";
import type { Post, Comment, CreatePostInput, CreateCommentInput } from "@/types/feed";
import type { CalendarEvent, CreateEventInput, UpdateEventInput } from "@/types/calendar";
import type { DashboardStats } from "@/types/dashboard";
import type { Devotional, Article, ArticleCategory } from "@/types/content";
import type {
  Transaction, Budget, SavingsGoal, FinanceSummary,
  CreateTransactionInput, CreateBudgetInput, CreateSavingsGoalInput,
} from "@/types/finance";
import type {
  Project, ProjectTask, CreateProjectInput, CreateTaskInput, UpdateTaskInput,
} from "@/types/project";
import type {
  Trip, TripDay, TripActivity, PackingItem,
  CreateTripInput, CreateActivityInput, CreatePackingItemInput,
} from "@/types/trip";
import type {
  EmergencyContact, EmergencyAlert, FamilyMemberLocation, SafetyChecklist, SafetyItem,
  CreateEmergencyContactInput, CreateAlertInput, CreateSafetyItemInput,
} from "@/types/emergency";
import type {
  VaultEntry, CreateVaultEntryInput, UpdateVaultEntryInput,
} from "@/types/vault";

export class MockFirebaseService implements IFirebaseService {
  private currentUser: User | null = null;
  private posts: Post[] = [];
  private comments: Record<string, Comment[]> = {};
  private events: CalendarEvent[] = [];
  private members: FamilyMember[] = [];
  private likes: Record<string, Set<string>> = {};
  private devotionals: Devotional[] = [];
  private articles: Article[] = [];
  private favorites: Set<string> = new Set();
  private transactions: Transaction[] = [];
  private budgets: Budget[] = [];
  private savingsGoals: SavingsGoal[] = [];
  private projects: Project[] = [];
  private tasks: Record<string, ProjectTask[]> = {};
  private trips: Trip[] = [];
  private tripDays: Record<string, TripDay[]> = {};
  private tripActivities: Record<string, TripActivity[]> = {};
  private packingItems: Record<string, PackingItem[]> = {};
  private contacts: EmergencyContact[] = [];
  private alerts: EmergencyAlert[] = [];
  private locations: FamilyMemberLocation[] = [];
  private safetyChecklist: SafetyChecklist | null = null;
  private vaultEntries: VaultEntry[] = [];
  private idCounter = 0;

  private nextId(prefix: string): string {
    this.idCounter++;
    return `${prefix}${Date.now()}-${this.idCounter}`;
  }

  // ── Auth ──────────────────────────────────────────────────────────

  async getCurrentUser(): Promise<User | null> {
    return this.currentUser;
  }

  async signIn(email: string, _password: string): Promise<User> {
    const user: User = {
      id: this.nextId("mock-user"),
      email,
      displayName: email.split("@")[0],
      role: "admin",
      photoURL: null,
      familyId: "mock-family-1",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.currentUser = user;
    this.seedMockData();
    return user;
  }

  async signUp(email: string, _password: string, displayName: string): Promise<User> {
    const user: User = {
      id: this.nextId("mock-user"),
      email,
      displayName,
      role: "admin",
      photoURL: null,
      familyId: "mock-family-1",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.currentUser = user;
    this.seedMockData();
    return user;
  }

  async signOut(): Promise<void> {
    this.currentUser = null;
  }

  // ── Family Profile ────────────────────────────────────────────────

  async getFamilyProfile(): Promise<FamilyProfile | null> {
    if (!this.currentUser) return null;
    return {
      id: this.currentUser.familyId,
      name: "Familia Demo",
      motto: "Unidos en amor y fe",
      photoURL: null,
      createdBy: this.currentUser.id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      memberCount: this.members.length + 1,
    };
  }

  async upsertFamilyProfile(profile: Partial<FamilyProfile>): Promise<FamilyProfile> {
    return {
      id: this.currentUser?.familyId ?? "mock-family-1",
      name: profile.name ?? "Familia Demo",
      motto: profile.motto ?? "Unidos en amor y fe",
      photoURL: profile.photoURL ?? null,
      createdBy: this.currentUser?.id ?? "mock-user",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      memberCount: this.members.length + 1,
    };
  }

  async getFamilyMembers(): Promise<FamilyMember[]> {
    return this.members;
  }

  async addFamilyMember(member: Omit<FamilyMember, "id">): Promise<FamilyMember> {
    const newMember: FamilyMember = {
      id: this.nextId("member"),
      ...member,
    };
    this.members.push(newMember);
    return newMember;
  }

  async updateFamilyMember(
    memberId: string,
    updates: Partial<FamilyMember>
  ): Promise<FamilyMember> {
    const idx = this.members.findIndex((m) => m.id === memberId);
    if (idx === -1) throw new Error("Member not found");
    this.members[idx] = { ...this.members[idx], ...updates };
    return this.members[idx];
  }

  async updateMemberRole(
    _familyId: string,
    memberId: string,
    role: FamilyRole
  ): Promise<void> {
    const idx = this.members.findIndex((m) => m.id === memberId);
    if (idx === -1) throw new Error("Member not found");
    this.members[idx] = { ...this.members[idx], role };
  }

  async removeMember(_familyId: string, memberId: string): Promise<void> {
    this.members = this.members.filter((m) => m.id !== memberId);
  }

  async uploadFile(_file: File, _path: string): Promise<string> {
    return "https://placehold.co/400x400?text=Mock+Upload";
  }

  // ── Feed ──────────────────────────────────────────────────────────

  async getFeedPosts(_familyId: string): Promise<Post[]> {
    return [...this.posts].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async createPost(familyId: string, input: CreatePostInput): Promise<Post> {
    const user = this.currentUser;
    if (!user && !input.authorName) throw new Error("Not authenticated");

    const post: Post = {
      id: this.nextId("post"),
      authorId: input.authorId ?? user?.id ?? "sistema",
      authorName: input.authorName ?? user?.displayName ?? "Sistema",
      authorPhotoURL: user?.photoURL ?? null,
      type: input.type,
      content: input.content,
      imageURLs: [],
      likeCount: 0,
      commentCount: 0,
      hasLiked: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.posts.unshift(post);
    return post;
  }

  async deletePost(_familyId: string, postId: string): Promise<void> {
    this.posts = this.posts.filter((p) => p.id !== postId);
  }

  async toggleLike(_familyId: string, postId: string, userId: string): Promise<boolean> {
    if (!this.likes[postId]) this.likes[postId] = new Set();
    const post = this.posts.find((p) => p.id === postId);
    if (!post) throw new Error("Post not found");

    if (this.likes[postId].has(userId)) {
      this.likes[postId].delete(userId);
      post.likeCount--;
      post.hasLiked = false;
      return false;
    } else {
      this.likes[postId].add(userId);
      post.likeCount++;
      post.hasLiked = true;
      return true;
    }
  }

  async addComment(familyId: string, postId: string, input: CreateCommentInput): Promise<Comment> {
    const user = this.currentUser;
    if (!user) throw new Error("Not authenticated");

    const comment: Comment = {
      id: this.nextId("comment"),
      authorId: user.id,
      authorName: user.displayName,
      authorPhotoURL: user.photoURL,
      content: input.content,
      createdAt: new Date().toISOString(),
    };

    if (!this.comments[postId]) this.comments[postId] = [];
    this.comments[postId].push(comment);

    const post = this.posts.find((p) => p.id === postId);
    if (post) post.commentCount = (this.comments[postId] || []).length;

    return comment;
  }

  async getComments(_familyId: string, postId: string): Promise<Comment[]> {
    return this.comments[postId] || [];
  }

  async deleteComment(_familyId: string, postId: string, commentId: string): Promise<void> {
    if (!this.comments[postId]) return;
    this.comments[postId] = this.comments[postId].filter((c) => c.id !== commentId);
    const post = this.posts.find((p) => p.id === postId);
    if (post) post.commentCount = this.comments[postId].length;
  }

  subscribeToFeed(_familyId: string, callback: (posts: Post[]) => void): () => void {
    callback([...this.posts].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ));
    return () => {};
  }

  // ── Calendar ──────────────────────────────────────────────────────

  async getEvents(_familyId: string): Promise<CalendarEvent[]> {
    return [...this.events].sort(
      (a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
    );
  }

  async createEvent(_familyId: string, input: CreateEventInput): Promise<CalendarEvent> {
    const user = this.currentUser;
    if (!user) throw new Error("Not authenticated");

    const colorMap: Record<string, string> = {
      birthday: "#EC4899",
      meeting: "#3B82F6",
      school: "#F59E0B",
      family: "#16A34A",
      reminder: "#8B5CF6",
    };

    const event: CalendarEvent = {
      id: this.nextId("event"),
      ...input,
      createdBy: user.id,
      createdAt: new Date().toISOString(),
      color: colorMap[input.type] || "#6B7280",
    };
    this.events.push(event);
    return event;
  }

  async updateEvent(_familyId: string, eventId: string, updates: UpdateEventInput): Promise<CalendarEvent> {
    const idx = this.events.findIndex((e) => e.id === eventId);
    if (idx === -1) throw new Error("Event not found");
    this.events[idx] = { ...this.events[idx], ...updates };
    return this.events[idx];
  }

  async deleteEvent(_familyId: string, eventId: string): Promise<void> {
    this.events = this.events.filter((e) => e.id !== eventId);
  }

  // ── Dashboard ─────────────────────────────────────────────────────

  async getDashboardStats(_familyId: string): Promise<DashboardStats> {
    const now = new Date();
    const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    return {
      memberCount: this.members.length + 1,
      postCount: this.posts.length,
      eventCount: this.events.length,
      upcomingEvents: this.events.filter((e) => {
        const d = new Date(e.startDate);
        return d >= now && d <= nextWeek;
      }).length,
      latestPosts: this.posts.length,
    };
  }

  // ── Devotionals ──────────────────────────────────────────────────

  async getTodayDevotional(): Promise<Devotional | null> {
    const today = new Date().toISOString().split("T")[0];
    return this.devotionals.find((d) => d.date === today) || this.devotionals[0] || null;
  }

  async getDevotionals(limit = 10): Promise<Devotional[]> {
    return this.devotionals.slice(0, limit);
  }

  async getDevotionalById(id: string): Promise<Devotional | null> {
    return this.devotionals.find((d) => d.id === id) || null;
  }

  // ── Articles ─────────────────────────────────────────────────────

  async getArticles(category?: ArticleCategory, limit = 20): Promise<Article[]> {
    let result = this.articles;
    if (category) result = result.filter((a) => a.category === category);
    return result.slice(0, limit).map((a) => ({
      ...a,
      isFavorite: this.favorites.has(a.id),
    }));
  }

  async getArticleById(id: string): Promise<Article | null> {
    const article = this.articles.find((a) => a.id === id);
    if (!article) return null;
    return { ...article, isFavorite: this.favorites.has(article.id) };
  }

  async toggleArticleFavorite(_familyId: string, articleId: string, _userId: string): Promise<boolean> {
    if (this.favorites.has(articleId)) {
      this.favorites.delete(articleId);
      return false;
    } else {
      this.favorites.add(articleId);
      return true;
    }
  }

  async getFavoriteArticles(_familyId: string): Promise<Article[]> {
    return this.articles
      .filter((a) => this.favorites.has(a.id))
      .map((a) => ({ ...a, isFavorite: true }));
  }

  // ── Finance: Transactions ────────────────────────────────────────

  async getTransactions(_familyId: string, month?: string): Promise<Transaction[]> {
    let result = this.transactions;
    if (month) result = result.filter((t) => t.date.startsWith(month));
    return result.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  async createTransaction(_familyId: string, input: CreateTransactionInput): Promise<Transaction> {
    const tx: Transaction = {
      id: this.nextId("tx"),
      ...input,
      createdBy: this.currentUser?.id ?? "unknown",
      createdAt: new Date().toISOString(),
    };
    this.transactions.push(tx);
    return tx;
  }

  async deleteTransaction(_familyId: string, transactionId: string): Promise<void> {
    this.transactions = this.transactions.filter((t) => t.id !== transactionId);
  }

  async getFinanceSummary(familyId: string, month?: string): Promise<FinanceSummary> {
    const transactions = await this.getTransactions(familyId, month);
    const totalIncome = transactions
      .filter((t) => t.type === "income")
      .reduce((s, t) => s + t.amount, 0);
    const totalExpense = transactions
      .filter((t) => t.type === "expense")
      .reduce((s, t) => s + t.amount, 0);

    return {
      totalIncome,
      totalExpense,
      balance: totalIncome - totalExpense,
      transactions,
      budgets: this.budgets,
      savingsGoals: this.savingsGoals,
    };
  }

  // ── Finance: Budgets ─────────────────────────────────────────────

  async getBudgets(_familyId: string, month?: string): Promise<Budget[]> {
    if (month) return this.budgets.filter((b) => b.month === month);
    return this.budgets;
  }

  async createBudget(_familyId: string, input: CreateBudgetInput): Promise<Budget> {
    const budget: Budget = {
      id: this.nextId("bud"),
      ...input,
      spent: 0,
      createdAt: new Date().toISOString(),
    };
    this.budgets.push(budget);
    return budget;
  }

  async updateBudget(_familyId: string, budgetId: string, limit: number): Promise<Budget> {
    const idx = this.budgets.findIndex((b) => b.id === budgetId);
    if (idx === -1) throw new Error("Budget not found");
    this.budgets[idx] = { ...this.budgets[idx], limit };
    return this.budgets[idx];
  }

  async deleteBudget(_familyId: string, budgetId: string): Promise<void> {
    this.budgets = this.budgets.filter((b) => b.id !== budgetId);
  }

  // ── Finance: Savings Goals ───────────────────────────────────────

  async getSavingsGoals(_familyId: string): Promise<SavingsGoal[]> {
    return this.savingsGoals;
  }

  async createSavingsGoal(_familyId: string, input: CreateSavingsGoalInput): Promise<SavingsGoal> {
    const goal: SavingsGoal = {
      id: this.nextId("goal"),
      ...input,
      currentAmount: input.currentAmount ?? 0,
      createdBy: this.currentUser?.id ?? "unknown",
      createdAt: new Date().toISOString(),
    };
    this.savingsGoals.push(goal);
    return goal;
  }

  async updateSavingsGoal(_familyId: string, goalId: string, updates: Partial<SavingsGoal>): Promise<SavingsGoal> {
    const idx = this.savingsGoals.findIndex((g) => g.id === goalId);
    if (idx === -1) throw new Error("Goal not found");
    this.savingsGoals[idx] = { ...this.savingsGoals[idx], ...updates };
    return this.savingsGoals[idx];
  }

  async deleteSavingsGoal(_familyId: string, goalId: string): Promise<void> {
    this.savingsGoals = this.savingsGoals.filter((g) => g.id !== goalId);
  }

  // ── Projects ─────────────────────────────────────────────────────

  async getProjects(_familyId: string): Promise<Project[]> {
    return this.projects;
  }

  async getProjectById(_familyId: string, projectId: string): Promise<Project | null> {
    return this.projects.find((p) => p.id === projectId) || null;
  }

  async createProject(_familyId: string, input: CreateProjectInput): Promise<Project> {
    const project: Project = {
      id: this.nextId("proj"),
      ...input,
      status: "active",
      progress: 0,
      createdBy: this.currentUser?.id ?? "unknown",
      memberCount: 1,
      taskCount: 0,
      completedTaskCount: 0,
      createdAt: new Date().toISOString(),
    };
    this.projects.push(project);
    this.tasks[project.id] = [];
    return project;
  }

  async updateProject(_familyId: string, projectId: string, updates: Partial<Project>): Promise<Project> {
    const idx = this.projects.findIndex((p) => p.id === projectId);
    if (idx === -1) throw new Error("Project not found");
    this.projects[idx] = { ...this.projects[idx], ...updates };
    return this.projects[idx];
  }

  async deleteProject(_familyId: string, projectId: string): Promise<void> {
    this.projects = this.projects.filter((p) => p.id !== projectId);
    delete this.tasks[projectId];
  }

  // ── Project Tasks ────────────────────────────────────────────────

  async getTasks(_familyId: string, projectId: string): Promise<ProjectTask[]> {
    return (this.tasks[projectId] || []).sort((a, b) => a.order - b.order);
  }

  async createTask(_familyId: string, input: CreateTaskInput): Promise<ProjectTask> {
    const tasks = this.tasks[input.projectId] || [];
    const task: ProjectTask = {
      id: this.nextId("t"),
      projectId: input.projectId,
      title: input.title,
      description: input.description,
      assigneeId: input.assigneeId ?? null,
      assigneeName: null,
      status: "pending",
      dueDate: input.dueDate ?? null,
      completedAt: null,
      order: tasks.length,
      createdAt: new Date().toISOString(),
    };
    this.tasks[input.projectId] = [...tasks, task];

    this.recalcProjectProgress(input.projectId);
    return task;
  }

  async updateTask(_familyId: string, projectId: string, taskId: string, updates: UpdateTaskInput): Promise<ProjectTask> {
    const tasks = this.tasks[projectId] || [];
    const idx = tasks.findIndex((t) => t.id === taskId);
    if (idx === -1) throw new Error("Task not found");

    if (updates.status === "completed" && tasks[idx].status !== "completed") {
      updates.completedAt = new Date().toISOString();
    } else if (updates.status && updates.status !== "completed") {
      updates.completedAt = null;
    }

    tasks[idx] = { ...tasks[idx], ...updates };
    this.recalcProjectProgress(projectId);
    return tasks[idx];
  }

  async deleteTask(_familyId: string, projectId: string, taskId: string): Promise<void> {
    this.tasks[projectId] = (this.tasks[projectId] || []).filter((t) => t.id !== taskId);
    this.recalcProjectProgress(projectId);
  }

  private recalcProjectProgress(projectId: string): void {
    const tasks = this.tasks[projectId] || [];
    const project = this.projects.find((p) => p.id === projectId);
    if (!project) return;
    project.taskCount = tasks.length;
    project.completedTaskCount = tasks.filter((t) => t.status === "completed").length;
    project.progress = project.taskCount > 0
      ? Math.round((project.completedTaskCount / project.taskCount) * 100)
      : 0;
  }

  // ── Helpers ───────────────────────────────────────────────────────

  private seedMockData(): void {
    if (this.members.length > 0) return;

    this.seedMembers();
    this.seedPosts();
    this.seedEvents();
    this.seedDevotionals();
    this.seedArticles();
    this.seedFinance();
    this.seedProjects();
    this.seedTrips();
    this.seedEmergency();
    this.seedVault();
  }

  private seedMembers(): void {
    this.members = [
      { id: "member-1", userId: "user-mama", displayName: "María", email: "maria@familia.com", role: "madre", photoURL: null, age: 35, relationship: "esposa", joinedAt: new Date().toISOString() },
      { id: "member-2", userId: "user-hijo1", displayName: "Mateo", email: "mateo@familia.com", role: "hijo", photoURL: null, age: 10, relationship: "hijo", joinedAt: new Date().toISOString() },
      { id: "member-3", userId: "user-hija1", displayName: "Sofía", email: "sofia@familia.com", role: "hija", photoURL: null, age: 7, relationship: "hija", joinedAt: new Date().toISOString() },
    ];
  }

  private seedPosts(): void {
    const now = new Date();
    this.posts = [
      { id: "post-1", authorId: "mock-user", authorName: "Papá", authorPhotoURL: null, type: "photo", content: "¡Primer día de escuela! Mateo y Sofía están felices.", imageURLs: ["https://placehold.co/600x400?text=Foto+Familiar"], likeCount: 2, commentCount: 1, hasLiked: false, createdAt: new Date(now.getTime() - 86400000).toISOString(), updatedAt: new Date(now.getTime() - 86400000).toISOString() },
      { id: "post-2", authorId: "user-mama", authorName: "María", authorPhotoURL: null, type: "important", content: "Reunión familiar este sábado a las 6pm en casa de los abuelos. ¡No falten!", imageURLs: [], likeCount: 1, commentCount: 0, hasLiked: false, createdAt: new Date(now.getTime() - 43200000).toISOString(), updatedAt: new Date(now.getTime() - 43200000).toISOString() },
      { id: "post-3", authorId: "mock-user", authorName: "Papá", authorPhotoURL: null, type: "general", content: "Hoy cocinamos juntos. ¡La familia que cocina unida permanece unida! 🍳", imageURLs: [], likeCount: 3, commentCount: 2, hasLiked: false, createdAt: new Date(now.getTime() - 3600000).toISOString(), updatedAt: new Date(now.getTime() - 3600000).toISOString() },
    ];
    this.comments["post-1"] = [{ id: "comment-1", authorId: "user-mama", authorName: "María", authorPhotoURL: null, content: "¡Qué grandes están! ❤️", createdAt: new Date(now.getTime() - 80000000).toISOString() }];
    this.comments["post-3"] = [
      { id: "comment-2", authorId: "user-mama", authorName: "María", authorPhotoURL: null, content: "La mejor cena de la semana 🥰", createdAt: new Date(now.getTime() - 3000000).toISOString() },
      { id: "comment-3", authorId: "user-hijo1", authorName: "Mateo", authorPhotoURL: null, content: "Yo hice los huevos!", createdAt: new Date(now.getTime() - 2500000).toISOString() },
    ];
    this.likes["post-1"] = new Set(["user-mama", "user-hijo1"]);
    this.likes["post-2"] = new Set(["mock-user"]);
    this.likes["post-3"] = new Set(["user-mama", "user-hijo1", "user-hija1"]);
  }

  private seedEvents(): void {
    const now = new Date();
    this.events = [
      { id: "event-1", title: "Reunión familiar en casa de abuelos", description: "Llevar postre y bebidas", startDate: new Date(now.getTime() + 3 * 86400000).toISOString(), endDate: new Date(now.getTime() + 3 * 86400000 + 7200000).toISOString(), type: "family", createdBy: "mock-user", createdAt: now.toISOString(), color: "#16A34A" },
      { id: "event-2", title: "Cumpleaños de Mateo", description: "Fiesta con amigos del cole", startDate: new Date(now.getTime() + 7 * 86400000).toISOString(), endDate: new Date(now.getTime() + 7 * 86400000 + 14400000).toISOString(), type: "birthday", createdBy: "user-mama", createdAt: now.toISOString(), color: "#EC4899" },
      { id: "event-3", title: "Entrega de notas", description: "Reunión de padres - colegio", startDate: new Date(now.getTime() + 5 * 86400000).toISOString(), endDate: new Date(now.getTime() + 5 * 86400000 + 3600000).toISOString(), type: "school", createdBy: "mock-user", createdAt: now.toISOString(), color: "#F59E0B" },
    ];
  }

  private seedDevotionals(): void {
    const today = new Date().toISOString().split("T")[0];
    this.devotionals = [
      {
        id: "dev-1", date: today,
        title: "La importancia del amor familiar",
        content: "El amor es el vínculo más fuerte que une a una familia. La Biblia nos enseña que el amor es paciente y bondadoso, no envidia ni es orgulloso. En el seno familiar, practicar el amor significa escuchar, perdonar y apoyar incondicionalmente.",
        verse: "Sobre todo, vístanse de amor, que es el vínculo perfecto.",
        verseReference: "Colosenses 3:14",
        reflection: "¿Cómo podemos demostrar más amor en nuestra familia hoy? Pequeños gestos como una palabra de aliento o un abrazo pueden transformar el ambiente del hogar.",
        type: "devotional", createdAt: new Date().toISOString(),
      },
      {
        id: "dev-2", date: today,
        title: "Gratitud en el hogar",
        content: "La gratitud transforma nuestra perspectiva. Cuando agradecemos por lo que tenemos —nuestra familia, nuestro hogar, nuestra salud— encontramos alegría en lo cotidiano. Una familia que practica la gratitud es una familia feliz.",
        verse: "Den gracias a Dios en toda situación, porque esta es su voluntad para ustedes en Cristo Jesús.",
        verseReference: "1 Tesalonicenses 5:18",
        reflection: "Hoy, tomate un momento para agradecer por tres bendiciones en tu vida familiar. Compartí tu gratitud con quienes amás.",
        type: "devotional", createdAt: new Date().toISOString(),
      },
      {
        id: "dev-3", date: today,
        title: "Fe que mueve montañas",
        content: "La fe es la certeza de lo que se espera y la convicción de lo que no se ve. Como familia, enfrentamos desafíos, pero la fe nos sostiene. Confiá en que Dios tiene un plan perfecto para tu hogar.",
        verse: "Porque para Dios nada hay imposible.",
        verseReference: "Lucas 1:37",
        reflection: "¿Qué desafío familiar necesitás entregar en oración esta semana? Recordá que no estás solo: Dios y tu familia son tu fortaleza.",
        type: "reflection", createdAt: new Date().toISOString(),
      },
    ];
  }

  private seedArticles(): void {
    const now = new Date().toISOString();
    this.articles = [
      { id: "art-1", title: "Cómo enseñar educación financiera a tus hijos", content: "La educación financiera es una de las habilidades más valiosas que podemos transmitir a nuestros hijos. Empezá con conceptos simples como el ahorro, la diferencia entre deseos y necesidades, y la importancia de planificar gastos. Usá una alcancía transparente para que vean crecer sus ahorros. Involucralos en decisiones financieras familiares apropiadas para su edad. Recordá: los niños aprenden más de lo que ven que de lo que les decimos.", category: "finance", author: "Somos Familia", imageURL: null, readTime: 4, publishDate: now, tags: ["finanzas", "educación", "familia", "niños"] },
      { id: "art-2", title: "El impacto de la tecnología en la vida familiar", content: "La tecnología puede unir o separar a las familias. Establecé zonas libres de pantallas, como la mesa del comedor. Creá momentos de conexión digital compartida: vean una película juntos o jueguen videojuegos en familia. Lo importante no es eliminar la tecnología, sino usarla con intención. Las mejores conversaciones suelen ocurrir cuando los dispositivos están guardados.", category: "technology", author: "Somos Familia", imageURL: null, readTime: 5, publishDate: now, tags: ["tecnología", "familia", "pantallas"] },
      { id: "art-3", title: "Alimentación saludable para toda la familia", content: "Una dieta balanceada es fundamental para la salud familiar. Incorporá frutas y verduras de colores variados en cada comida. Cociná en familia: los niños que ayudan en la cocina comen más variado. Reducí los alimentos procesados y las bebidas azucaradas. La hidratación con agua es clave. Pequeños cambios hacen grandes diferencias en la energía y bienestar de todos.", category: "health", author: "Somos Familia", imageURL: null, readTime: 6, publishDate: now, tags: ["salud", "alimentación", "familia"] },
      { id: "art-4", title: "Fundamentos de filosofía para la vida diaria", content: "La filosofía no es solo para académicos. Los estoicos nos enseñan a enfocarnos en lo que podemos controlar y aceptar lo que no. Marco Aurelio decía: 'La felicidad de tu vida depende de la calidad de tus pensamientos'. Aplicá esto en tu hogar: no podés controlar lo que pasa afuera, pero sí cómo reaccionás y el ambiente que creás en tu familia.", category: "philosophy", author: "Somos Familia", imageURL: null, readTime: 7, publishDate: now, tags: ["filosofía", "estoicismo", "reflexión"] },
      { id: "art-5", title: "La ciencia del sueño: por qué dormir bien es vital", content: "Dormir bien no es un lujo, es una necesidad biológica. Durante el sueño, el cerebro consolida memorias, repara tejidos y regula hormonas. Para los niños, el sueño es crucial para el crecimiento. Establecé rutinas de sueño consistentes para toda la familia: misma hora de acostarse, ambiente oscuro, sin pantallas una hora antes. Una familia que duerme bien, vive mejor.", category: "science", author: "Somos Familia", imageURL: null, readTime: 5, publishDate: now, tags: ["ciencia", "sueño", "salud"] },
    ];
  }

  private seedFinance(): void {
    const now = new Date().toISOString();
    const month = new Date().toISOString().slice(0, 7);
    this.transactions = [
      { id: "tx-1", amount: 800000, type: "income", category: "salary", description: "Salario mensual", date: month + "-01", createdBy: "mock-user", createdAt: now },
      { id: "tx-2", amount: 250000, type: "expense", category: "housing", description: "Alquiler", date: month + "-02", createdBy: "mock-user", createdAt: now },
      { id: "tx-3", amount: 120000, type: "expense", category: "food", description: "Supermercado", date: month + "-05", createdBy: "user-mama", createdAt: now },
      { id: "tx-4", amount: 45000, type: "expense", category: "transport", description: "Gasolina", date: month + "-08", createdBy: "mock-user", createdAt: now },
      { id: "tx-5", amount: 80000, type: "expense", category: "education", description: "Útiles escolares", date: month + "-10", createdBy: "user-mama", createdAt: now },
      { id: "tx-6", amount: 35000, type: "expense", category: "entertainment", description: "Cine familiar", date: month + "-15", createdBy: "mock-user", createdAt: now },
    ];
    this.budgets = [
      { id: "bud-1", month, category: "food", limit: 200000, spent: 120000, createdAt: now },
      { id: "bud-2", month, category: "transport", limit: 80000, spent: 45000, createdAt: now },
      { id: "bud-3", month, category: "entertainment", limit: 60000, spent: 35000, createdAt: now },
    ];
    this.savingsGoals = [
      { id: "goal-1", name: "Vacaciones a la playa", targetAmount: 500000, currentAmount: 200000, deadline: new Date(Date.now() + 90 * 86400000).toISOString(), category: "vacation", createdBy: "mock-user", createdAt: now },
      { id: "goal-2", name: "Fondo de emergencia", targetAmount: 1000000, currentAmount: 350000, deadline: null, category: "emergency", createdBy: "mock-user", createdAt: now },
      { id: "goal-3", name: "Curso de inglés para Mateo", targetAmount: 150000, currentAmount: 100000, deadline: new Date(Date.now() + 30 * 86400000).toISOString(), category: "education", createdBy: "user-mama", createdAt: now },
    ];
  }

  private seedProjects(): void {
    const now = new Date().toISOString();
    const p1: Project = {
      id: "proj-1", name: "Remodelar la sala", description: "Pintar paredes, cambiar muebles y decorar", status: "active",
      deadline: new Date(Date.now() + 30 * 86400000).toISOString(), progress: 40, createdBy: "mock-user",
      memberCount: 2, taskCount: 4, completedTaskCount: 2, createdAt: now,
    };
    const p2: Project = {
      id: "proj-2", name: "Fiesta de cumpleaños de Sofía", description: "Organizar fiesta, invitaciones, decoración, pastel", status: "active",
      deadline: new Date(Date.now() + 14 * 86400000).toISOString(), progress: 20, createdBy: "user-mama",
      memberCount: 3, taskCount: 5, completedTaskCount: 1, createdAt: now,
    };
    this.projects = [p1, p2];
    this.tasks["proj-1"] = [
      { id: "t1", projectId: "proj-1", title: "Comprar pintura", description: "Color beige para paredes", assigneeId: "mock-user", assigneeName: "Papá", status: "completed", dueDate: null, completedAt: now, order: 1, createdAt: now },
      { id: "t2", projectId: "proj-1", title: "Pintar paredes", description: "Sala y pasillo", assigneeId: "mock-user", assigneeName: "Papá", status: "completed", dueDate: null, completedAt: now, order: 2, createdAt: now },
      { id: "t3", projectId: "proj-1", title: "Elegir muebles nuevos", description: "Sofá y mesa de centro", assigneeId: "user-mama", assigneeName: "María", status: "in-progress", dueDate: new Date(Date.now() + 7 * 86400000).toISOString(), completedAt: null, order: 3, createdAt: now },
      { id: "t4", projectId: "proj-1", title: "Decorar con plantas", description: "Macetas y plantas de interior", assigneeId: null, assigneeName: null, status: "pending", dueDate: new Date(Date.now() + 20 * 86400000).toISOString(), completedAt: null, order: 4, createdAt: now },
    ];
    this.tasks["proj-2"] = [
      { id: "t5", projectId: "proj-2", title: "Hacer lista de invitados", description: "", assigneeId: "user-mama", assigneeName: "María", status: "completed", dueDate: null, completedAt: now, order: 1, createdAt: now },
      { id: "t6", projectId: "proj-2", title: "Enviar invitaciones", description: "Por WhatsApp o impresas", assigneeId: "user-mama", assigneeName: "María", status: "in-progress", dueDate: new Date(Date.now() + 3 * 86400000).toISOString(), completedAt: null, order: 2, createdAt: now },
      { id: "t7", projectId: "proj-2", title: "Encargar pastel", description: "Sabor chocolate con fresas", assigneeId: null, assigneeName: null, status: "pending", dueDate: new Date(Date.now() + 10 * 86400000).toISOString(), completedAt: null, order: 3, createdAt: now },
      { id: "t8", projectId: "proj-2", title: "Comprar decoración", description: "Globos, serpentinas, mantel", assigneeId: "mock-user", assigneeName: "Papá", status: "pending", dueDate: new Date(Date.now() + 5 * 86400000).toISOString(), completedAt: null, order: 4, createdAt: now },
      { id: "t9", projectId: "proj-2", title: "Preparar juegos", description: "Piñata, carrera de sacos", assigneeId: null, assigneeName: null, status: "pending", dueDate: new Date(Date.now() + 12 * 86400000).toISOString(), completedAt: null, order: 5, createdAt: now },
    ];
  }

  private seedTrips(): void {
    const now = new Date().toISOString();
    const t1: Trip = {
      id: "trip-1", familyId: "mock-family-1", destination: "Playa Tamarindo, Guanacaste",
      description: "Vacaciones de verano en la playa. Sol, arena y tiempo en familia.",
      startDate: new Date(Date.now() + 30 * 86400000).toISOString(),
      endDate: new Date(Date.now() + 35 * 86400000).toISOString(),
      status: "planning", budget: 600000, expenses: 150000,
      coverImage: null, dayCount: 5, createdBy: "mock-user", createdAt: now,
    };
    const t2: Trip = {
      id: "trip-2", familyId: "mock-family-1", destination: "La Fortuna, San Carlos",
      description: "Fin de semana en las aguas termales con vista al Volcán Arenal.",
      startDate: new Date(Date.now() + 14 * 86400000).toISOString(),
      endDate: new Date(Date.now() + 16 * 86400000).toISOString(),
      status: "planning", budget: 250000, expenses: 50000,
      coverImage: null, dayCount: 3, createdBy: "user-mama", createdAt: now,
    };
    this.trips = [t1, t2];

    const day1a: TripDay = { id: "day-t1-1", tripId: "trip-1", day: 1, date: new Date(Date.now() + 30 * 86400000).toISOString(), activities: [] };
    const day1b: TripDay = { id: "day-t1-2", tripId: "trip-1", day: 2, date: new Date(Date.now() + 31 * 86400000).toISOString(), activities: [] };
    const day2a: TripDay = { id: "day-t2-1", tripId: "trip-2", day: 1, date: new Date(Date.now() + 14 * 86400000).toISOString(), activities: [] };
    this.tripDays["trip-1"] = [day1a, day1b];
    this.tripDays["trip-2"] = [day2a];

    this.tripActivities["day-t1-1"] = [
      { id: "act-1", dayId: "day-t1-1", title: "Viaje en carro a Tamarindo", description: "Salir temprano, parar en Liberia para desayunar", time: "06:00", location: "San José → Tamarindo", category: "transport", order: 1 },
      { id: "act-2", dayId: "day-t1-1", title: "Check-in en el hotel", description: "Hotel Tamarindo Diria", time: "14:00", location: "Tamarindo", category: "lodging", order: 2 },
      { id: "act-3", dayId: "day-t1-1", title: "Atardecer en la playa", description: "Caminata por la playa al atardecer", time: "17:00", location: "Playa Tamarindo", category: "activity", order: 3 },
    ];
    this.tripActivities["day-t1-2"] = [
      { id: "act-4", dayId: "day-t1-2", title: "Clase de surf familiar", description: "Instructor para todos, tablas incluidas", time: "08:00", location: "Playa Tamarindo", category: "activity", order: 1 },
      { id: "act-5", dayId: "day-t1-2", title: "Almuerzo en Nogui's", description: "Restaurante frente al mar", time: "12:30", location: "Tamarindo centro", category: "food", order: 2 },
    ];
    this.tripActivities["day-t2-1"] = [
      { id: "act-6", dayId: "day-t2-1", title: "Tour de canopy", description: "Tirolesa con vista al volcán", time: "09:00", location: "Arenal", category: "activity", order: 1 },
      { id: "act-7", dayId: "day-t2-1", title: "Aguas termales", description: "Relax en Tabacón", time: "15:00", location: "Tabacón Resort", category: "activity", order: 2 },
    ];

    this.packingItems["trip-1"] = [
      { id: "pack-1", tripId: "trip-1", name: "Trajes de baño", quantity: 4, category: "clothing", packed: true, assignedTo: null },
      { id: "pack-2", tripId: "trip-1", name: "Protector solar", quantity: 2, category: "toiletries", packed: true, assignedTo: null },
      { id: "pack-3", tripId: "trip-1", name: "Cargadores", quantity: 3, category: "electronics", packed: false, assignedTo: null },
      { id: "pack-4", tripId: "trip-1", name: "Pasaportes / Cédulas", quantity: 4, category: "documents", packed: false, assignedTo: "mock-user" },
      { id: "pack-5", tripId: "trip-1", name: "Juguetes de playa", quantity: 1, category: "kids", packed: false, assignedTo: null },
      { id: "pack-6", tripId: "trip-1", name: "Botiquín primeros auxilios", quantity: 1, category: "medications", packed: false, assignedTo: "user-mama" },
    ];
    this.packingItems["trip-2"] = [
      { id: "pack-7", tripId: "trip-2", name: "Chaquetas impermeables", quantity: 4, category: "clothing", packed: false, assignedTo: null },
      { id: "pack-8", tripId: "trip-2", name: "Repelente de insectos", quantity: 2, category: "toiletries", packed: true, assignedTo: null },
      { id: "pack-9", tripId: "trip-2", name: "Cámara fotográfica", quantity: 1, category: "electronics", packed: false, assignedTo: "mock-user" },
    ];
  }

  // ── Trips ──────────────────────────────────────────────────────────

  async getTrips(_familyId: string): Promise<Trip[]> {
    return this.trips;
  }

  async getTripById(_familyId: string, tripId: string): Promise<Trip | null> {
    return this.trips.find((t) => t.id === tripId) ?? null;
  }

  async createTrip(_familyId: string, input: CreateTripInput): Promise<Trip> {
    const now = new Date().toISOString();
    const start = new Date(input.startDate);
    const end = new Date(input.endDate);
    const dayCount = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / 86400000) + 1);
    const trip: Trip = {
      id: this.nextId("trip"),
      familyId: "mock-family-1",
      destination: input.destination,
      description: input.description,
      startDate: input.startDate,
      endDate: input.endDate,
      status: "planning",
      budget: input.budget,
      expenses: 0,
      coverImage: null,
      dayCount,
      createdBy: "mock-user",
      createdAt: now,
    };
    this.trips.push(trip);
    const days: TripDay[] = [];
    for (let i = 0; i < dayCount; i++) {
      const d = new Date(start);
      d.setDate(d.getDate() + i);
      const day: TripDay = {
        id: `day-${trip.id}-${i + 1}`,
        tripId: trip.id,
        day: i + 1,
        date: d.toISOString(),
        activities: [],
      };
      days.push(day);
      this.tripActivities[day.id] = [];
    }
    this.tripDays[trip.id] = days;
    this.packingItems[trip.id] = [];
    return trip;
  }

  async updateTrip(_familyId: string, tripId: string, updates: Partial<Trip>): Promise<Trip> {
    const trip = this.trips.find((t) => t.id === tripId);
    if (!trip) throw new Error("Trip not found");
    Object.assign(trip, updates);
    return trip;
  }

  async deleteTrip(_familyId: string, tripId: string): Promise<void> {
    this.trips = this.trips.filter((t) => t.id !== tripId);
    delete this.tripDays[tripId];
    delete this.packingItems[tripId];
  }

  // ── Trip Days & Activities ─────────────────────────────────────────

  async getTripDays(_familyId: string, tripId: string): Promise<TripDay[]> {
    const days = this.tripDays[tripId] || [];
    return days.map((d) => ({
      ...d,
      activities: this.tripActivities[d.id] || [],
    }));
  }

  async addActivity(_familyId: string, tripId: string, dayId: string, input: CreateActivityInput): Promise<TripActivity> {
    const acts = this.tripActivities[dayId] || [];
    const activity: TripActivity = {
      id: this.nextId("act"),
      dayId,
      title: input.title,
      description: input.description,
      time: input.time,
      location: input.location,
      category: input.category,
      order: acts.length + 1,
    };
    this.tripActivities[dayId] = [...acts, activity];
    return activity;
  }

  async updateActivity(_familyId: string, _tripId: string, dayId: string, activityId: string, updates: Partial<TripActivity>): Promise<TripActivity> {
    const acts = this.tripActivities[dayId] || [];
    const idx = acts.findIndex((a) => a.id === activityId);
    if (idx === -1) throw new Error("Activity not found");
    acts[idx] = { ...acts[idx], ...updates };
    this.tripActivities[dayId] = acts;
    return acts[idx];
  }

  async deleteActivity(_familyId: string, _tripId: string, dayId: string, activityId: string): Promise<void> {
    const acts = this.tripActivities[dayId] || [];
    this.tripActivities[dayId] = acts.filter((a) => a.id !== activityId);
  }

  // ── Packing List ───────────────────────────────────────────────────

  async getPackingItems(_familyId: string, tripId: string): Promise<PackingItem[]> {
    return this.packingItems[tripId] || [];
  }

  async createPackingItem(_familyId: string, tripId: string, input: CreatePackingItemInput): Promise<PackingItem> {
    const items = this.packingItems[tripId] || [];
    const item: PackingItem = {
      id: this.nextId("pack"),
      tripId,
      name: input.name,
      quantity: input.quantity,
      category: input.category,
      packed: false,
      assignedTo: input.assignedTo,
    };
    this.packingItems[tripId] = [...items, item];
    return item;
  }

  async togglePacked(_familyId: string, tripId: string, itemId: string): Promise<PackingItem> {
    const items = this.packingItems[tripId] || [];
    const idx = items.findIndex((i) => i.id === itemId);
    if (idx === -1) throw new Error("Packing item not found");
    items[idx] = { ...items[idx], packed: !items[idx].packed };
    this.packingItems[tripId] = items;
    return items[idx];
  }

  async deletePackingItem(_familyId: string, tripId: string, itemId: string): Promise<void> {
    const items = this.packingItems[tripId] || [];
    this.packingItems[tripId] = items.filter((i) => i.id !== itemId);
  }

  // ═══════════════════════════════════════════════════════════════════
  //  Emergency
  // ═══════════════════════════════════════════════════════════════════

  private seedEmergency(): void {
    const now = new Date().toISOString();

    this.contacts = [
      { id: "contact-1", familyId: "mock-family-1", name: "Dr. Carlos Vargas", phone: "+506 2222-3333", relationship: "Médico familiar", isPriority: true, notes: "Clínica San José, consulta los lunes y miércoles", createdAt: now },
      { id: "contact-2", familyId: "mock-family-1", name: "Abuela Rosa", phone: "+506 8888-1111", relationship: "Abuela materna", isPriority: true, notes: "Vive a 5 minutos, tiene llave de la casa", createdAt: now },
      { id: "contact-3", familyId: "mock-family-1", name: "Bomberos Costa Rica", phone: "911", relationship: "Emergencias", isPriority: true, notes: "", createdAt: now },
      { id: "contact-4", familyId: "mock-family-1", name: "Cruz Roja", phone: "128", relationship: "Ambulancia", isPriority: true, notes: "", createdAt: now },
      { id: "contact-5", familyId: "mock-family-1", name: "Escuela República", phone: "+506 2444-5555", relationship: "Colegio niños", isPriority: false, notes: "Mateo y Sofía — hablar con directora Marta", createdAt: now },
    ];

    this.alerts = [];

    this.locations = [
      { memberId: "mock-user", memberName: "Papá", latitude: 9.9281, longitude: -84.0907, updatedAt: new Date().toISOString(), isSharing: true },
      { memberId: "user-mama", memberName: "María", latitude: 9.9312, longitude: -84.0823, updatedAt: new Date(Date.now() - 300000).toISOString(), isSharing: true },
      { memberId: "user-hijo1", memberName: "Mateo", latitude: 9.9350, longitude: -84.0880, updatedAt: new Date(Date.now() - 120000).toISOString(), isSharing: true },
      { memberId: "user-hija1", memberName: "Sofía", latitude: 9.9285, longitude: -84.0902, updatedAt: new Date(Date.now() - 60000).toISOString(), isSharing: true },
    ];

    this.safetyChecklist = {
      id: "safety-1",
      familyId: "mock-family-1",
      name: "Kit de emergencia familiar",
      items: [
        { id: "sitem-1", name: "Agua potable (3 días)", description: "2 litros por persona por día", checked: true, checkedBy: "mock-user", checkedAt: now, order: 1 },
        { id: "sitem-2", name: "Alimentos no perecederos", description: "Enlatados, granola, barras energéticas", checked: true, checkedBy: "user-mama", checkedAt: now, order: 2 },
        { id: "sitem-3", name: "Botiquín de primeros auxilios", description: "Vendas, alcohol, gasas, termómetro, medicamentos básicos", checked: true, checkedBy: "mock-user", checkedAt: now, order: 3 },
        { id: "sitem-4", name: "Linternas y baterías", description: "Al menos 2 linternas con baterías extra", checked: false, checkedBy: null, checkedAt: null, order: 4 },
        { id: "sitem-5", name: "Documentos importantes", description: "Copias de cédulas, pasaportes, pólizas de seguro", checked: false, checkedBy: null, checkedAt: null, order: 5 },
        { id: "sitem-6", name: "Radio portátil", description: "Con baterías o dinamo", checked: false, checkedBy: null, checkedAt: null, order: 6 },
        { id: "sitem-7", name: "Plan de evacuación", description: "Ruta y punto de encuentro definido y practicado", checked: false, checkedBy: null, checkedAt: null, order: 7 },
        { id: "sitem-8", name: "Mochila de emergencia", description: "Lista para tomar y salir en < 2 minutos", checked: false, checkedBy: null, checkedAt: null, order: 8 },
      ],
      createdAt: now,
    };
  }

  // ── Emergency Contacts ──────────────────────────────────────────

  async getEmergencyContacts(_familyId: string): Promise<EmergencyContact[]> {
    return this.contacts;
  }

  async createEmergencyContact(_familyId: string, input: CreateEmergencyContactInput): Promise<EmergencyContact> {
    const contact: EmergencyContact = {
      id: this.nextId("contact"),
      familyId: _familyId,
      name: input.name,
      phone: input.phone,
      relationship: input.relationship,
      isPriority: input.isPriority,
      notes: input.notes,
      createdAt: new Date().toISOString(),
    };
    this.contacts.push(contact);
    return contact;
  }

  async updateEmergencyContact(_familyId: string, contactId: string, updates: Partial<EmergencyContact>): Promise<EmergencyContact> {
    const idx = this.contacts.findIndex((c) => c.id === contactId);
    if (idx === -1) throw new Error("Contact not found");
    this.contacts[idx] = { ...this.contacts[idx], ...updates };
    return this.contacts[idx];
  }

  async deleteEmergencyContact(_familyId: string, contactId: string): Promise<void> {
    this.contacts = this.contacts.filter((c) => c.id !== contactId);
  }

  // ── Emergency Alerts ────────────────────────────────────────────

  async getEmergencyAlerts(_familyId: string): Promise<EmergencyAlert[]> {
    return this.alerts;
  }

  async sendEmergencyAlert(_familyId: string, input: CreateAlertInput): Promise<EmergencyAlert> {
    this.idCounter++;
    const now = new Date().toISOString();
    const alert: EmergencyAlert = {
      id: this.nextId("alert"),
      familyId: _familyId,
      sentBy: "mock-user",
      sentByName: "Papá",
      severity: input.severity,
      message: input.message,
      latitude: input.latitude,
      longitude: input.longitude,
      createdAt: now,
      acknowledgedBy: [],
    };
    this.alerts.unshift(alert);
    return alert;
  }

  async acknowledgeAlert(_familyId: string, alertId: string, userId: string): Promise<EmergencyAlert> {
    const idx = this.alerts.findIndex((a) => a.id === alertId);
    if (idx === -1) throw new Error("Alert not found");
    if (!this.alerts[idx].acknowledgedBy.includes(userId)) {
      this.alerts[idx].acknowledgedBy.push(userId);
    }
    return this.alerts[idx];
  }

  // ── Member Locations ────────────────────────────────────────────

  async getMemberLocations(_familyId: string): Promise<FamilyMemberLocation[]> {
    return this.locations;
  }

  async updateMemberLocation(_familyId: string, memberId: string, lat: number, lng: number): Promise<FamilyMemberLocation> {
    const idx = this.locations.findIndex((l) => l.memberId === memberId);
    if (idx === -1) {
      const loc: FamilyMemberLocation = { memberId, memberName: "Yo", latitude: lat, longitude: lng, updatedAt: new Date().toISOString(), isSharing: true };
      this.locations.push(loc);
      return loc;
    }
    this.locations[idx] = { ...this.locations[idx], latitude: lat, longitude: lng, updatedAt: new Date().toISOString() };
    return this.locations[idx];
  }

  async toggleLocationSharing(_familyId: string, memberId: string): Promise<FamilyMemberLocation> {
    const idx = this.locations.findIndex((l) => l.memberId === memberId);
    if (idx === -1) throw new Error("Location not found");
    this.locations[idx] = { ...this.locations[idx], isSharing: !this.locations[idx].isSharing };
    return this.locations[idx];
  }

  // ── Safety Checklist ────────────────────────────────────────────

  async getSafetyChecklist(_familyId: string): Promise<SafetyChecklist> {
    if (!this.safetyChecklist) {
      this.safetyChecklist = { id: "safety-1", familyId: _familyId, name: "Kit de emergencia", items: [], createdAt: new Date().toISOString() };
    }
    return this.safetyChecklist;
  }

  async addSafetyItem(_familyId: string, input: CreateSafetyItemInput): Promise<SafetyItem> {
    if (!this.safetyChecklist) {
      this.safetyChecklist = { id: "safety-1", familyId: _familyId, name: "Kit de emergencia", items: [], createdAt: new Date().toISOString() };
    }
    const item: SafetyItem = {
      id: this.nextId("sitem"),
      name: input.name,
      description: input.description,
      checked: false,
      checkedBy: null,
      checkedAt: null,
      order: this.safetyChecklist.items.length + 1,
    };
    this.safetyChecklist.items.push(item);
    return item;
  }

  async toggleSafetyItem(_familyId: string, itemId: string, userId: string): Promise<SafetyItem> {
    if (!this.safetyChecklist) throw new Error("Checklist not found");
    const idx = this.safetyChecklist.items.findIndex((i) => i.id === itemId);
    if (idx === -1) throw new Error("Item not found");
    const item = this.safetyChecklist.items[idx];
    item.checked = !item.checked;
    item.checkedBy = item.checked ? userId : null;
    item.checkedAt = item.checked ? new Date().toISOString() : null;
    return item;
  }

  async deleteSafetyItem(_familyId: string, itemId: string): Promise<void> {
    if (!this.safetyChecklist) return;
    this.safetyChecklist.items = this.safetyChecklist.items.filter((i) => i.id !== itemId);
  }

  // ═══════════════════════════════════════════════════════════════════
  //  Vault
  // ═══════════════════════════════════════════════════════════════════

  private seedVault(): void {
    const now = new Date().toISOString();
    this.vaultEntries = [
      {
        id: "vault-1", familyId: "mock-family-1", title: "Netflix Familiar", username: "familia@email.com",
        password: "Netflix2024!", url: "https://netflix.com", notes: "Plan familiar premium, 4 pantallas",
        visibility: "shared", createdBy: "mock-user", createdByName: "Papá", createdAt: now, updatedAt: now,
      },
      {
        id: "vault-2", familyId: "mock-family-1", title: "WiFi de casa", username: "admin",
        password: "FamiliaWiFi2024#", url: "https://192.168.1.1", notes: "Red: Familia_2.4G / Familia_5G",
        visibility: "shared", createdBy: "mock-user", createdByName: "Papá", createdAt: now, updatedAt: now,
      },
      {
        id: "vault-3", familyId: "mock-family-1", title: "Supermercado en línea", username: "maria@familia.com",
        password: "SuperM4rket!", url: "https://supermercado.cr", notes: "Cuenta con envío gratis",
        visibility: "shared", createdBy: "user-mama", createdByName: "María", createdAt: now, updatedAt: now,
      },
      {
        id: "vault-4", familyId: "mock-family-1", title: "Email personal Papá", username: "papa@gmail.com",
        password: "Pap4Per$onal", url: "https://gmail.com", notes: "Correo personal, no compartir fuera de la familia",
        visibility: "private", createdBy: "mock-user", createdByName: "Papá", createdAt: now, updatedAt: now,
      },
      {
        id: "vault-5", familyId: "mock-family-1", title: "Banco Nacional", username: "cuenta_familiar",
        password: "BN#Fam2024", url: "https://bncr.fi.cr", notes: "Cuenta de ahorros conjunta",
        visibility: "shared", createdBy: "user-mama", createdByName: "María", createdAt: now, updatedAt: now,
      },
    ];
  }

  // ── Vault Methods ────────────────────────────────────────────────

  async getVaultEntries(_familyId: string): Promise<VaultEntry[]> {
    return this.vaultEntries;
  }

  async getVaultEntryById(_familyId: string, entryId: string): Promise<VaultEntry | null> {
    return this.vaultEntries.find((e) => e.id === entryId) ?? null;
  }

  async createVaultEntry(_familyId: string, input: CreateVaultEntryInput): Promise<VaultEntry> {
    const now = new Date().toISOString();
    const entry: VaultEntry = {
      id: this.nextId("vault-"),
      familyId: _familyId,
      title: input.title,
      username: input.username,
      password: input.password,
      url: input.url,
      notes: input.notes,
      visibility: input.visibility,
      createdBy: "mock-user",
      createdByName: "Papá",
      createdAt: now,
      updatedAt: now,
    };
    this.vaultEntries.push(entry);
    return entry;
  }

  async updateVaultEntry(_familyId: string, entryId: string, updates: UpdateVaultEntryInput): Promise<VaultEntry> {
    const idx = this.vaultEntries.findIndex((e) => e.id === entryId);
    if (idx === -1) throw new Error("Vault entry not found");
    this.vaultEntries[idx] = { ...this.vaultEntries[idx], ...updates, updatedAt: new Date().toISOString() };
    return this.vaultEntries[idx];
  }

  async deleteVaultEntry(_familyId: string, entryId: string): Promise<void> {
    this.vaultEntries = this.vaultEntries.filter((e) => e.id !== entryId);
  }
}
