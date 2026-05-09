// ─── RealFirebaseService ────────────────────────────────────────────

import type { IFirebaseService } from "./types";
import type { User, FamilyProfile, FamilyMember, FamilyRole } from "@/types/user";
import type { Post, Comment, CreatePostInput, CreateCommentInput } from "@/types/feed";
import type { CalendarEvent, CreateEventInput, UpdateEventInput } from "@/types/calendar";
import type { DashboardStats } from "@/types/dashboard";
import type { Devotional, Article, ArticleCategory } from "@/types/content";
import type { Transaction, Budget, SavingsGoal, FinanceSummary, CreateTransactionInput, CreateBudgetInput, CreateSavingsGoalInput } from "@/types/finance";
import type { Project, ProjectTask, CreateProjectInput, CreateTaskInput, UpdateTaskInput } from "@/types/project";
import type { Trip, TripDay, TripActivity, PackingItem, CreateTripInput, CreateActivityInput, CreatePackingItemInput } from "@/types/trip";
import type { EmergencyContact, EmergencyAlert, FamilyMemberLocation, SafetyChecklist, SafetyItem, CreateEmergencyContactInput, CreateAlertInput, CreateSafetyItemInput } from "@/types/emergency";
import type { VaultEntry, CreateVaultEntryInput, UpdateVaultEntryInput } from "@/types/vault";
import {
  getAuthInstance, getDb, getStorageInstance,
} from "@/lib/firebase/config";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  type User as FirebaseUser,
} from "firebase/auth";
import {
  collection, doc, getDoc, getDocs, setDoc, addDoc, updateDoc, deleteDoc,
  query, where, orderBy, onSnapshot, serverTimestamp, Timestamp, limit, increment,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

function ts(d: unknown): string {
  if (d instanceof Timestamp) return d.toDate().toISOString();
  if (d instanceof Date) return d.toISOString();
  if (typeof d === "string") return d;
  return new Date().toISOString();
}

function mapUser(fbUser: FirebaseUser, data: Record<string, unknown>): User {
  return {
    id: fbUser.uid,
    email: fbUser.email ?? data.email as string ?? "",
    displayName: fbUser.displayName ?? data.displayName as string ?? "",
    photoURL: fbUser.photoURL ?? (data.photoURL as string) ?? null,
    familyId: data.familyId as string ?? "",
    role: (data.role as FamilyRole) ?? "admin",
    createdAt: ts(data.createdAt),
    updatedAt: ts(data.updatedAt),
  };
}

export class RealFirebaseService implements IFirebaseService {
  private currentUser: User | null = null;

  // ── Auth ──────────────────────────────────────────────────────────

  async getCurrentUser(): Promise<User | null> {
    const fbUser = getAuthInstance().currentUser;
    if (!fbUser) return null;
    const snap = await getDoc(doc(getDb(), "users", fbUser.uid));
    if (!snap.exists()) return null;
    this.currentUser = mapUser(fbUser, snap.data());
    return this.currentUser;
  }

  async signIn(email: string, password: string): Promise<User> {
    const cred = await signInWithEmailAndPassword(getAuthInstance(), email, password);
    const snap = await getDoc(doc(getDb(), "users", cred.user.uid));
    if (!snap.exists()) throw new Error("Usuario no encontrado");
    this.currentUser = mapUser(cred.user, snap.data());
    return this.currentUser;
  }

  async signUp(email: string, password: string, displayName: string): Promise<User> {
    const cred = await createUserWithEmailAndPassword(getAuthInstance(), email, password);
    const familyRef = doc(collection(getDb(), "families"));
    const now = new Date().toISOString();

    const userData = {
      email,
      displayName,
      photoURL: null,
      familyId: familyRef.id,
      role: "admin" as FamilyRole,
      createdAt: now,
      updatedAt: now,
    };
    await setDoc(doc(getDb(), "users", cred.user.uid), userData);

    await setDoc(familyRef, {
      name: "Mi Familia",
      motto: "",
      createdAt: now,
      createdBy: cred.user.uid,
      updatedAt: now,
    });

    this.currentUser = mapUser(cred.user, userData);
    return this.currentUser;
  }

  async signOut(): Promise<void> {
    await firebaseSignOut(getAuthInstance());
    this.currentUser = null;
  }

  // ── Family Profile ────────────────────────────────────────────────

  async getFamilyProfile(): Promise<FamilyProfile | null> {
    if (!this.currentUser?.familyId) return null;
    const snap = await getDoc(doc(getDb(), "families", this.currentUser.familyId));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      id: snap.id,
      name: d.name as string,
      motto: d.motto as string,
      photoURL: d.photoURL as string,
      createdAt: ts(d.createdAt),
      updatedAt: ts(d.updatedAt),
      createdBy: d.createdBy as string,
      memberCount: d.memberCount as number ?? 0,
    };
  }

  async upsertFamilyProfile(profile: Partial<FamilyProfile>): Promise<FamilyProfile> {
    const fid = this.currentUser!.familyId;
    const ref = doc(getDb(), "families", fid);
    await setDoc(ref, { ...profile, updatedAt: new Date().toISOString() }, { merge: true });
    return (await this.getFamilyProfile())!;
  }

  async getFamilyMembers(): Promise<FamilyMember[]> {
    const fid = this.currentUser!.familyId;
    const snap = await getDocs(collection(getDb(), "families", fid, "members"));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as FamilyMember));
  }

  async addFamilyMember(member: Omit<FamilyMember, "id">): Promise<FamilyMember> {
    const fid = this.currentUser!.familyId;
    const ref = await addDoc(collection(getDb(), "families", fid, "members"), member);
    return { id: ref.id, ...member };
  }

  async updateFamilyMember(memberId: string, updates: Partial<FamilyMember>): Promise<FamilyMember> {
    const fid = this.currentUser!.familyId;
    const ref = doc(getDb(), "families", fid, "members", memberId);
    await updateDoc(ref, updates as Record<string, unknown>);
    const snap = await getDoc(ref);
    return { id: snap.id, ...snap.data() } as FamilyMember;
  }

  async updateMemberRole(_familyId: string, memberId: string, role: FamilyRole): Promise<void> {
    const fid = this.currentUser!.familyId;
    await updateDoc(doc(getDb(), "families", fid, "members", memberId), { role });
  }

  async removeMember(_familyId: string, memberId: string): Promise<void> {
    const fid = this.currentUser!.familyId;
    await deleteDoc(doc(getDb(), "families", fid, "members", memberId));
  }

  // ── File Upload ───────────────────────────────────────────────────

  async uploadFile(file: File, path: string): Promise<string> {
    const storageRef = ref(getStorageInstance(), path);
    await uploadBytes(storageRef, file);
    return getDownloadURL(storageRef);
  }

  // ── Feed ──────────────────────────────────────────────────────────

  async getFeedPosts(familyId: string): Promise<Post[]> {
    const q = query(collection(getDb(), "families", familyId, "posts"), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id, ...data,
        createdAt: ts(data.createdAt), updatedAt: ts(data.updatedAt),
      } as Post;
    });
  }

  async createPost(familyId: string, input: CreatePostInput): Promise<Post> {
    const now = new Date().toISOString();
    const post = {
      authorId: input.authorId ?? this.currentUser?.id ?? "sistema",
      authorName: input.authorName ?? this.currentUser?.displayName ?? "Sistema",
      authorPhotoURL: this.currentUser?.photoURL ?? null,
      type: input.type,
      content: input.content,
      imageURLs: [] as string[],
      likeCount: 0,
      commentCount: 0,
      hasLiked: false,
      createdAt: now,
      updatedAt: now,
    };
    const ref = await addDoc(collection(getDb(), "families", familyId, "posts"), post);
    return { id: ref.id, ...post };
  }

  async deletePost(familyId: string, postId: string): Promise<void> {
    await deleteDoc(doc(getDb(), "families", familyId, "posts", postId));
  }

  async toggleLike(familyId: string, postId: string, userId: string): Promise<boolean> {
    const likeRef = doc(getDb(), "families", familyId, "posts", postId, "likes", userId);
    const snap = await getDoc(likeRef);
    const postRef = doc(getDb(), "families", familyId, "posts", postId);
    if (snap.exists()) {
      await deleteDoc(likeRef);
      await updateDoc(postRef, { likeCount: increment(-1) });
      return false;
    }
    await setDoc(likeRef, { userId, createdAt: new Date().toISOString() });
    await updateDoc(postRef, { likeCount: increment(1) });
    return true;
  }

  async addComment(familyId: string, postId: string, input: CreateCommentInput): Promise<Comment> {
    const now = new Date().toISOString();
    const comment = {
      authorId: this.currentUser!.id,
      authorName: this.currentUser!.displayName,
      authorPhotoURL: this.currentUser?.photoURL ?? null,
      content: input.content,
      createdAt: now,
    };
    const ref = await addDoc(collection(getDb(), "families", familyId, "posts", postId, "comments"), comment);
    await updateDoc(doc(getDb(), "families", familyId, "posts", postId), { commentCount: increment(1) });
    return { id: ref.id, ...comment };
  }

  async getComments(familyId: string, postId: string): Promise<Comment[]> {
    const q = query(collection(getDb(), "families", familyId, "posts", postId, "comments"), orderBy("createdAt", "asc"));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data(), createdAt: ts(d.data().createdAt) } as Comment));
  }

  async deleteComment(familyId: string, postId: string, commentId: string): Promise<void> {
    await deleteDoc(doc(getDb(), "families", familyId, "posts", postId, "comments", commentId));
    await updateDoc(doc(getDb(), "families", familyId, "posts", postId), { commentCount: increment(-1) });
  }

  subscribeToFeed(familyId: string, callback: (posts: Post[]) => void): () => void {
    const q = query(collection(getDb(), "families", familyId, "posts"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      const posts = snap.docs.map((d) => {
        const data = d.data();
        return { id: d.id, ...data, createdAt: ts(data.createdAt), updatedAt: ts(data.updatedAt) } as Post;
      });
      callback(posts);
    });
    return unsub;
  }

  // ── Calendar ──────────────────────────────────────────────────────

  async getEvents(familyId: string): Promise<CalendarEvent[]> {
    const snap = await getDocs(collection(getDb(), "families", familyId, "events"));
    return snap.docs.map((d) => ({ id: d.id, ...d.data(), createdAt: ts(d.data().createdAt) } as CalendarEvent));
  }

  async createEvent(familyId: string, input: CreateEventInput): Promise<CalendarEvent> {
    const now = new Date().toISOString();
    const event = { ...input, createdBy: this.currentUser?.id ?? "", createdAt: now, color: ((input as unknown as Record<string, unknown>).color as string) ?? "#16A34A" };
    const ref = await addDoc(collection(getDb(), "families", familyId, "events"), event);
    return { id: ref.id, ...event } as unknown as CalendarEvent;
  }

  async updateEvent(familyId: string, eventId: string, updates: UpdateEventInput): Promise<CalendarEvent> {
    await updateDoc(doc(getDb(), "families", familyId, "events", eventId), updates as Record<string, unknown>);
    const snap = await getDoc(doc(getDb(), "families", familyId, "events", eventId));
    return { id: snap.id, ...snap.data() } as CalendarEvent;
  }

  async deleteEvent(familyId: string, eventId: string): Promise<void> {
    await deleteDoc(doc(getDb(), "families", familyId, "events", eventId));
  }

  // ── Dashboard ─────────────────────────────────────────────────────

  async getDashboardStats(familyId: string): Promise<DashboardStats> {
    const [posts, events, members] = await Promise.all([
      getDocs(collection(getDb(), "families", familyId, "posts")),
      getDocs(collection(getDb(), "families", familyId, "events")),
      getDocs(collection(getDb(), "families", familyId, "members")),
    ]);
    const now = new Date();
    const upcoming = events.docs.filter((d) => {
      const start = new Date(d.data().startDate);
      return start >= now && start <= new Date(now.getTime() + 7 * 86400000);
    }).length;
    return { postCount: posts.size, eventCount: events.size, memberCount: members.size, upcomingEvents: upcoming, latestPosts: posts.size };
  }

  // ── Devotionals ──────────────────────────────────────────────────

  async getTodayDevotional(): Promise<Devotional | null> { return null; }
  async getDevotionals(_limit?: number): Promise<Devotional[]> { return []; }
  async getDevotionalById(_id: string): Promise<Devotional | null> { return null; }

  // ── Articles ─────────────────────────────────────────────────────

  async getArticles(_category?: ArticleCategory, _limit?: number): Promise<Article[]> { return []; }
  async getArticleById(_id: string): Promise<Article | null> { return null; }
  async toggleArticleFavorite(_familyId: string, _articleId: string, _userId: string): Promise<boolean> { return false; }
  async getFavoriteArticles(_familyId: string): Promise<Article[]> { return []; }

  // ── Finance ──────────────────────────────────────────────────────

  async getTransactions(familyId: string, month?: string): Promise<Transaction[]> {
    const q = month
      ? query(collection(getDb(), "families", familyId, "transactions"), where("date", ">=", `${month}-01`), where("date", "<=", `${month}-31`), orderBy("date", "desc"))
      : query(collection(getDb(), "families", familyId, "transactions"), orderBy("date", "desc"));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data(), createdAt: ts(d.data().createdAt) } as Transaction));
  }

  async createTransaction(familyId: string, input: CreateTransactionInput): Promise<Transaction> {
    const trx = { ...input, createdBy: this.currentUser?.id ?? "", createdAt: new Date().toISOString() };
    const ref = await addDoc(collection(getDb(), "families", familyId, "transactions"), trx);
    return { id: ref.id, ...trx };
  }

  async deleteTransaction(familyId: string, txId: string): Promise<void> {
    await deleteDoc(doc(getDb(), "families", familyId, "transactions", txId));
  }

  async getFinanceSummary(familyId: string, _month?: string): Promise<FinanceSummary> {
    const [txs, budgets, goals] = await Promise.all([
      this.getTransactions(familyId), this.getBudgets(familyId), this.getSavingsGoals(familyId),
    ]);
    const income = txs.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
    const expense = txs.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
    return { totalIncome: income, totalExpense: expense, balance: income - expense, budgets, savingsGoals: goals, transactions: txs };
  }

  async getBudgets(familyId: string, _month?: string): Promise<Budget[]> {
    const snap = await getDocs(collection(getDb(), "families", familyId, "budgets"));
    return snap.docs.map((d) => ({ id: d.id, ...d.data(), createdAt: ts(d.data().createdAt) } as Budget));
  }

  async createBudget(familyId: string, input: CreateBudgetInput): Promise<Budget> {
    const b = { ...input, spent: 0, createdAt: new Date().toISOString() };
    const ref = await addDoc(collection(getDb(), "families", familyId, "budgets"), b);
    return { id: ref.id, ...b };
  }

  async updateBudget(familyId: string, budgetId: string, limitAmount: number): Promise<Budget> {
    await updateDoc(doc(getDb(), "families", familyId, "budgets", budgetId), { limit: limitAmount });
    const snap = await getDoc(doc(getDb(), "families", familyId, "budgets", budgetId));
    return { id: snap.id, ...snap.data() } as Budget;
  }

  async deleteBudget(familyId: string, budgetId: string): Promise<void> {
    await deleteDoc(doc(getDb(), "families", familyId, "budgets", budgetId));
  }

  async getSavingsGoals(familyId: string): Promise<SavingsGoal[]> {
    const snap = await getDocs(collection(getDb(), "families", familyId, "savingsGoals"));
    return snap.docs.map((d) => ({ id: d.id, ...d.data(), createdAt: ts(d.data().createdAt) } as SavingsGoal));
  }

  async createSavingsGoal(familyId: string, input: CreateSavingsGoalInput): Promise<SavingsGoal> {
    const g = { ...input, currentAmount: 0, createdBy: this.currentUser?.id ?? "", createdAt: new Date().toISOString() };
    const ref = await addDoc(collection(getDb(), "families", familyId, "savingsGoals"), g);
    return { id: ref.id, ...g };
  }

  async updateSavingsGoal(familyId: string, goalId: string, updates: Partial<SavingsGoal>): Promise<SavingsGoal> {
    await updateDoc(doc(getDb(), "families", familyId, "savingsGoals", goalId), updates as Record<string, unknown>);
    const snap = await getDoc(doc(getDb(), "families", familyId, "savingsGoals", goalId));
    return { id: snap.id, ...snap.data() } as SavingsGoal;
  }

  async deleteSavingsGoal(familyId: string, goalId: string): Promise<void> {
    await deleteDoc(doc(getDb(), "families", familyId, "savingsGoals", goalId));
  }

  // ── Projects ─────────────────────────────────────────────────────

  async getProjects(familyId: string): Promise<Project[]> {
    const snap = await getDocs(collection(getDb(), "families", familyId, "projects"));
    return snap.docs.map((d) => ({ id: d.id, ...d.data(), createdAt: ts(d.data().createdAt) } as Project));
  }

  async getProjectById(familyId: string, projectId: string): Promise<Project | null> {
    const snap = await getDoc(doc(getDb(), "families", familyId, "projects", projectId));
    if (!snap.exists()) return null;
    return { id: snap.id, ...snap.data(), createdAt: ts(snap.data().createdAt) } as Project;
  }

  async createProject(familyId: string, input: CreateProjectInput): Promise<Project> {
    const p = { ...input, status: "active" as const, progress: 0, memberCount: 1, taskCount: 0, completedTaskCount: 0, createdBy: this.currentUser?.id ?? "", createdAt: new Date().toISOString() };
    const ref = await addDoc(collection(getDb(), "families", familyId, "projects"), p);
    return { id: ref.id, ...p };
  }

  async updateProject(familyId: string, projectId: string, updates: Partial<Project>): Promise<Project> {
    await updateDoc(doc(getDb(), "families", familyId, "projects", projectId), updates as Record<string, unknown>);
    return (await this.getProjectById(familyId, projectId))!;
  }

  async deleteProject(familyId: string, projectId: string): Promise<void> {
    await deleteDoc(doc(getDb(), "families", familyId, "projects", projectId));
  }

  async getTasks(familyId: string, projectId: string): Promise<ProjectTask[]> {
    const snap = await getDocs(collection(getDb(), "families", familyId, "projects", projectId, "tasks"));
    return snap.docs.map((d) => ({ id: d.id, ...d.data(), createdAt: ts(d.data().createdAt) } as ProjectTask));
  }

  async createTask(familyId: string, input: CreateTaskInput): Promise<ProjectTask> {
    const t = { ...input, status: "pending" as const, assigneeName: null as string | null, completedAt: null as string | null, order: 0, createdAt: new Date().toISOString() };
    const ref = await addDoc(collection(getDb(), "families", familyId, "projects", input.projectId, "tasks"), t);
    return { id: ref.id, ...t };
  }

  async updateTask(familyId: string, projectId: string, taskId: string, updates: UpdateTaskInput): Promise<ProjectTask> {
    await updateDoc(doc(getDb(), "families", familyId, "projects", projectId, "tasks", taskId), updates as Record<string, unknown>);
    const snap = await getDoc(doc(getDb(), "families", familyId, "projects", projectId, "tasks", taskId));
    return { id: snap.id, ...snap.data() } as ProjectTask;
  }

  async deleteTask(familyId: string, projectId: string, taskId: string): Promise<void> {
    await deleteDoc(doc(getDb(), "families", familyId, "projects", projectId, "tasks", taskId));
  }

  // ── Trips ────────────────────────────────────────────────────────

  async getTrips(familyId: string): Promise<Trip[]> {
    const snap = await getDocs(collection(getDb(), "families", familyId, "trips"));
    return snap.docs.map((d) => ({ id: d.id, ...d.data(), createdAt: ts(d.data().createdAt) } as Trip));
  }

  async getTripById(familyId: string, tripId: string): Promise<Trip | null> {
    const snap = await getDoc(doc(getDb(), "families", familyId, "trips", tripId));
    if (!snap.exists()) return null;
    return { id: snap.id, ...snap.data(), createdAt: ts(snap.data().createdAt) } as Trip;
  }

  async createTrip(familyId: string, input: CreateTripInput): Promise<Trip> {
    const start = new Date(input.startDate); const end = new Date(input.endDate);
    const dayCount = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / 86400000) + 1);
    const trip = { ...input, familyId, status: "planning" as const, expenses: 0, coverImage: null as string | null, dayCount, createdBy: this.currentUser?.id ?? "", createdAt: new Date().toISOString() };
    const ref = await addDoc(collection(getDb(), "families", familyId, "trips"), trip);
    return { id: ref.id, ...trip };
  }

  async updateTrip(familyId: string, tripId: string, updates: Partial<Trip>): Promise<Trip> {
    await updateDoc(doc(getDb(), "families", familyId, "trips", tripId), updates as Record<string, unknown>);
    return (await this.getTripById(familyId, tripId))!;
  }

  async deleteTrip(familyId: string, tripId: string): Promise<void> {
    await deleteDoc(doc(getDb(), "families", familyId, "trips", tripId));
  }

  async getTripDays(familyId: string, tripId: string): Promise<TripDay[]> {
    const snap = await getDocs(collection(getDb(), "families", familyId, "trips", tripId, "days"));
    const days = snap.docs.map((d) => ({ id: d.id, ...d.data() } as TripDay));
    for (const day of days) {
      const actSnap = await getDocs(collection(getDb(), "families", familyId, "trips", tripId, "days", day.id, "activities"));
      day.activities = actSnap.docs.map((a) => ({ id: a.id, ...a.data() } as TripActivity));
    }
    return days;
  }

  async addActivity(familyId: string, tripId: string, dayId: string, input: CreateActivityInput): Promise<TripActivity> {
    const ref = await addDoc(collection(getDb(), "families", familyId, "trips", tripId, "days", dayId, "activities"), { ...input, dayId, order: 0 });
    return { id: ref.id, dayId, ...input, order: 0 };
  }

  async updateActivity(familyId: string, tripId: string, dayId: string, actId: string, updates: Partial<TripActivity>): Promise<TripActivity> {
    await updateDoc(doc(getDb(), "families", familyId, "trips", tripId, "days", dayId, "activities", actId), updates as Record<string, unknown>);
    const snap = await getDoc(doc(getDb(), "families", familyId, "trips", tripId, "days", dayId, "activities", actId));
    return { id: snap.id, ...snap.data() } as TripActivity;
  }

  async deleteActivity(familyId: string, tripId: string, dayId: string, actId: string): Promise<void> {
    await deleteDoc(doc(getDb(), "families", familyId, "trips", tripId, "days", dayId, "activities", actId));
  }

  async getPackingItems(familyId: string, tripId: string): Promise<PackingItem[]> {
    const snap = await getDocs(collection(getDb(), "families", familyId, "trips", tripId, "packing"));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as PackingItem));
  }

  async createPackingItem(familyId: string, tripId: string, input: CreatePackingItemInput): Promise<PackingItem> {
    const item = { ...input, packed: false };
    const ref = await addDoc(collection(getDb(), "families", familyId, "trips", tripId, "packing"), item);
    return { id: ref.id, tripId, ...item };
  }

  async togglePacked(familyId: string, tripId: string, itemId: string): Promise<PackingItem> {
    const ref = doc(getDb(), "families", familyId, "trips", tripId, "packing", itemId);
    const snap = await getDoc(ref);
    const current = snap.data()!;
    await updateDoc(ref, { packed: !current.packed });
    return { id: snap.id, tripId, ...current, packed: !current.packed } as PackingItem;
  }

  async deletePackingItem(familyId: string, tripId: string, itemId: string): Promise<void> {
    await deleteDoc(doc(getDb(), "families", familyId, "trips", tripId, "packing", itemId));
  }

  // ── Emergency ────────────────────────────────────────────────────

  async getEmergencyContacts(familyId: string): Promise<EmergencyContact[]> {
    const snap = await getDocs(collection(getDb(), "families", familyId, "emergencyContacts"));
    return snap.docs.map((d) => ({ id: d.id, ...d.data(), createdAt: ts(d.data().createdAt) } as EmergencyContact));
  }

  async createEmergencyContact(familyId: string, input: CreateEmergencyContactInput): Promise<EmergencyContact> {
    const c = { ...input, familyId, createdAt: new Date().toISOString() };
    const ref = await addDoc(collection(getDb(), "families", familyId, "emergencyContacts"), c);
    return { id: ref.id, ...c };
  }

  async updateEmergencyContact(familyId: string, contactId: string, updates: Partial<EmergencyContact>): Promise<EmergencyContact> {
    await updateDoc(doc(getDb(), "families", familyId, "emergencyContacts", contactId), updates as Record<string, unknown>);
    const snap = await getDoc(doc(getDb(), "families", familyId, "emergencyContacts", contactId));
    return { id: snap.id, ...snap.data() } as EmergencyContact;
  }

  async deleteEmergencyContact(familyId: string, contactId: string): Promise<void> {
    await deleteDoc(doc(getDb(), "families", familyId, "emergencyContacts", contactId));
  }

  async getEmergencyAlerts(familyId: string): Promise<EmergencyAlert[]> {
    const q = query(collection(getDb(), "families", familyId, "emergencyAlerts"), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data(), createdAt: ts(d.data().createdAt) } as EmergencyAlert));
  }

  async sendEmergencyAlert(familyId: string, input: CreateAlertInput): Promise<EmergencyAlert> {
    const alert = {
      familyId, sentBy: this.currentUser?.id ?? "", sentByName: this.currentUser?.displayName ?? "",
      severity: input.severity, message: input.message, latitude: input.latitude, longitude: input.longitude,
      createdAt: new Date().toISOString(), acknowledgedBy: [],
    };
    const ref = await addDoc(collection(getDb(), "families", familyId, "emergencyAlerts"), alert);
    return { id: ref.id, ...alert };
  }

  async acknowledgeAlert(familyId: string, alertId: string, userId: string): Promise<EmergencyAlert> {
    const ref = doc(getDb(), "families", familyId, "emergencyAlerts", alertId);
    const snap = await getDoc(ref);
    const data = snap.data() as EmergencyAlert;
    const ack = [...(data.acknowledgedBy || []), userId].filter((v, i, a) => a.indexOf(v) === i);
    await updateDoc(ref, { acknowledgedBy: ack });
    const updated = await getDoc(ref);
    return { id: updated.id, ...updated.data() } as EmergencyAlert;
  }

  async getMemberLocations(familyId: string): Promise<FamilyMemberLocation[]> {
    const snap = await getDocs(collection(getDb(), "families", familyId, "locations"));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as unknown as FamilyMemberLocation));
  }

  async updateMemberLocation(familyId: string, memberId: string, lat: number, lng: number): Promise<FamilyMemberLocation> {
    const loc = { memberId, memberName: this.currentUser?.displayName ?? "", latitude: lat, longitude: lng, updatedAt: new Date().toISOString(), isSharing: true };
    await setDoc(doc(getDb(), "families", familyId, "locations", memberId), loc, { merge: true });
    return loc;
  }

  async toggleLocationSharing(familyId: string, memberId: string): Promise<FamilyMemberLocation> {
    const ref = doc(getDb(), "families", familyId, "locations", memberId);
    const snap = await getDoc(ref);
    const current = snap.data() as FamilyMemberLocation;
    await updateDoc(ref, { isSharing: !current.isSharing });
    return { ...current, isSharing: !current.isSharing };
  }

  async getSafetyChecklist(familyId: string): Promise<SafetyChecklist> {
    const itemsSnap = await getDocs(collection(getDb(), "families", familyId, "safetyItems"));
    const items = itemsSnap.docs.map((d) => ({ id: d.id, ...d.data() } as SafetyItem));
    return { id: familyId, familyId, name: "Kit de emergencia", items, createdAt: "" };
  }

  async addSafetyItem(familyId: string, input: CreateSafetyItemInput): Promise<SafetyItem> {
    const item = { ...input, checked: false, checkedBy: null, checkedAt: null, order: 0 };
    const ref = await addDoc(collection(getDb(), "families", familyId, "safetyItems"), item);
    return { id: ref.id, ...item };
  }

  async toggleSafetyItem(familyId: string, itemId: string, userId: string): Promise<SafetyItem> {
    const ref = doc(getDb(), "families", familyId, "safetyItems", itemId);
    const snap = await getDoc(ref);
    const item = { id: snap.id, ...snap.data() } as SafetyItem;
    await updateDoc(ref, { checked: !item.checked, checkedBy: !item.checked ? userId : null, checkedAt: !item.checked ? new Date().toISOString() : null });
    return { ...item, checked: !item.checked };
  }

  async deleteSafetyItem(familyId: string, itemId: string): Promise<void> {
    await deleteDoc(doc(getDb(), "families", familyId, "safetyItems", itemId));
  }

  // ── Vault ────────────────────────────────────────────────────────

  async getVaultEntries(familyId: string): Promise<VaultEntry[]> {
    const snap = await getDocs(collection(getDb(), "families", familyId, "vaultEntries"));
    return snap.docs.map((d) => ({ id: d.id, ...d.data(), createdAt: ts(d.data().createdAt), updatedAt: ts(d.data().updatedAt) } as VaultEntry));
  }

  async getVaultEntryById(familyId: string, entryId: string): Promise<VaultEntry | null> {
    const snap = await getDoc(doc(getDb(), "families", familyId, "vaultEntries", entryId));
    if (!snap.exists()) return null;
    return { id: snap.id, ...snap.data(), createdAt: ts(snap.data().createdAt), updatedAt: ts(snap.data().updatedAt) } as VaultEntry;
  }

  async createVaultEntry(familyId: string, input: CreateVaultEntryInput): Promise<VaultEntry> {
    const now = new Date().toISOString();
    const entry = { ...input, familyId, createdBy: this.currentUser?.id ?? "", createdByName: this.currentUser?.displayName ?? "", createdAt: now, updatedAt: now };
    const ref = await addDoc(collection(getDb(), "families", familyId, "vaultEntries"), entry);
    return { id: ref.id, ...entry };
  }

  async updateVaultEntry(familyId: string, entryId: string, updates: UpdateVaultEntryInput): Promise<VaultEntry> {
    await updateDoc(doc(getDb(), "families", familyId, "vaultEntries", entryId), { ...updates, updatedAt: new Date().toISOString() } as Record<string, unknown>);
    return (await this.getVaultEntryById(familyId, entryId))!;
  }

  async deleteVaultEntry(familyId: string, entryId: string): Promise<void> {
    await deleteDoc(doc(getDb(), "families", familyId, "vaultEntries", entryId));
  }
}
