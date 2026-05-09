// ─── IFirebaseService Interface ─────────────────────────────────────
// Contract for data access. Implemented by MockFirebaseService and RealFirebaseService.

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

export interface IFirebaseService {
  // ── Auth ────────────────────────────────────────────────────────
  getCurrentUser(): Promise<User | null>;
  signIn(email: string, password: string): Promise<User>;
  signUp(email: string, password: string, displayName: string): Promise<User>;
  signOut(): Promise<void>;

  // ── Family Profile ──────────────────────────────────────────────
  getFamilyProfile(): Promise<FamilyProfile | null>;
  upsertFamilyProfile(profile: Partial<FamilyProfile>): Promise<FamilyProfile>;
  getFamilyMembers(): Promise<FamilyMember[]>;
  addFamilyMember(member: Omit<FamilyMember, "id">): Promise<FamilyMember>;
  updateFamilyMember(memberId: string, updates: Partial<FamilyMember>): Promise<FamilyMember>;
  updateMemberRole(familyId: string, memberId: string, role: FamilyRole): Promise<void>;
  removeMember(familyId: string, memberId: string): Promise<void>;

  // ── File Upload ─────────────────────────────────────────────────
  uploadFile(file: File, path: string): Promise<string>;

  // ── Feed ────────────────────────────────────────────────────────
  getFeedPosts(familyId: string): Promise<Post[]>;
  createPost(familyId: string, input: CreatePostInput): Promise<Post>;
  deletePost(familyId: string, postId: string): Promise<void>;
  toggleLike(familyId: string, postId: string, userId: string): Promise<boolean>;
  addComment(familyId: string, postId: string, input: CreateCommentInput): Promise<Comment>;
  getComments(familyId: string, postId: string): Promise<Comment[]>;
  deleteComment(familyId: string, postId: string, commentId: string): Promise<void>;
  subscribeToFeed(familyId: string, callback: (posts: Post[]) => void): () => void;

  // ── Calendar ────────────────────────────────────────────────────
  getEvents(familyId: string): Promise<CalendarEvent[]>;
  createEvent(familyId: string, input: CreateEventInput): Promise<CalendarEvent>;
  updateEvent(familyId: string, eventId: string, updates: UpdateEventInput): Promise<CalendarEvent>;
  deleteEvent(familyId: string, eventId: string): Promise<void>;

  // ── Dashboard ───────────────────────────────────────────────────
  getDashboardStats(familyId: string): Promise<DashboardStats>;

  // ── Devotionals ──────────────────────────────────────────────────
  getTodayDevotional(): Promise<Devotional | null>;
  getDevotionals(limit?: number): Promise<Devotional[]>;
  getDevotionalById(id: string): Promise<Devotional | null>;

  // ── Articles ─────────────────────────────────────────────────────
  getArticles(category?: ArticleCategory, limit?: number): Promise<Article[]>;
  getArticleById(id: string): Promise<Article | null>;
  toggleArticleFavorite(familyId: string, articleId: string, userId: string): Promise<boolean>;
  getFavoriteArticles(familyId: string): Promise<Article[]>;

  // ── Finance: Transactions ────────────────────────────────────────
  getTransactions(familyId: string, month?: string): Promise<Transaction[]>;
  createTransaction(familyId: string, input: CreateTransactionInput): Promise<Transaction>;
  deleteTransaction(familyId: string, transactionId: string): Promise<void>;
  getFinanceSummary(familyId: string, month?: string): Promise<FinanceSummary>;

  // ── Finance: Budgets ─────────────────────────────────────────────
  getBudgets(familyId: string, month?: string): Promise<Budget[]>;
  createBudget(familyId: string, input: CreateBudgetInput): Promise<Budget>;
  updateBudget(familyId: string, budgetId: string, limit: number): Promise<Budget>;
  deleteBudget(familyId: string, budgetId: string): Promise<void>;

  // ── Finance: Savings Goals ───────────────────────────────────────
  getSavingsGoals(familyId: string): Promise<SavingsGoal[]>;
  createSavingsGoal(familyId: string, input: CreateSavingsGoalInput): Promise<SavingsGoal>;
  updateSavingsGoal(familyId: string, goalId: string, updates: Partial<SavingsGoal>): Promise<SavingsGoal>;
  deleteSavingsGoal(familyId: string, goalId: string): Promise<void>;

  // ── Projects ─────────────────────────────────────────────────────
  getProjects(familyId: string): Promise<Project[]>;
  getProjectById(familyId: string, projectId: string): Promise<Project | null>;
  createProject(familyId: string, input: CreateProjectInput): Promise<Project>;
  updateProject(familyId: string, projectId: string, updates: Partial<Project>): Promise<Project>;
  deleteProject(familyId: string, projectId: string): Promise<void>;

  // ── Project Tasks ────────────────────────────────────────────────
  getTasks(familyId: string, projectId: string): Promise<ProjectTask[]>;
  createTask(familyId: string, input: CreateTaskInput): Promise<ProjectTask>;
  updateTask(familyId: string, projectId: string, taskId: string, updates: UpdateTaskInput): Promise<ProjectTask>;
  deleteTask(familyId: string, projectId: string, taskId: string): Promise<void>;

  // ── Trips ────────────────────────────────────────────────────────
  getTrips(familyId: string): Promise<Trip[]>;
  getTripById(familyId: string, tripId: string): Promise<Trip | null>;
  createTrip(familyId: string, input: CreateTripInput): Promise<Trip>;
  updateTrip(familyId: string, tripId: string, updates: Partial<Trip>): Promise<Trip>;
  deleteTrip(familyId: string, tripId: string): Promise<void>;

  // ── Trip Days & Activities ────────────────────────────────────────
  getTripDays(familyId: string, tripId: string): Promise<TripDay[]>;
  addActivity(familyId: string, tripId: string, dayId: string, input: CreateActivityInput): Promise<TripActivity>;
  updateActivity(familyId: string, tripId: string, dayId: string, activityId: string, updates: Partial<TripActivity>): Promise<TripActivity>;
  deleteActivity(familyId: string, tripId: string, dayId: string, activityId: string): Promise<void>;

  // ── Packing List ─────────────────────────────────────────────────
  getPackingItems(familyId: string, tripId: string): Promise<PackingItem[]>;
  createPackingItem(familyId: string, tripId: string, input: CreatePackingItemInput): Promise<PackingItem>;
  togglePacked(familyId: string, tripId: string, itemId: string): Promise<PackingItem>;
  deletePackingItem(familyId: string, tripId: string, itemId: string): Promise<void>;

  // ── Emergency ────────────────────────────────────────────────────
  getEmergencyContacts(familyId: string): Promise<EmergencyContact[]>;
  createEmergencyContact(familyId: string, input: CreateEmergencyContactInput): Promise<EmergencyContact>;
  updateEmergencyContact(familyId: string, contactId: string, updates: Partial<EmergencyContact>): Promise<EmergencyContact>;
  deleteEmergencyContact(familyId: string, contactId: string): Promise<void>;

  getEmergencyAlerts(familyId: string): Promise<EmergencyAlert[]>;
  sendEmergencyAlert(familyId: string, input: CreateAlertInput): Promise<EmergencyAlert>;
  acknowledgeAlert(familyId: string, alertId: string, userId: string): Promise<EmergencyAlert>;

  getMemberLocations(familyId: string): Promise<FamilyMemberLocation[]>;
  updateMemberLocation(familyId: string, memberId: string, lat: number, lng: number): Promise<FamilyMemberLocation>;
  toggleLocationSharing(familyId: string, memberId: string): Promise<FamilyMemberLocation>;

  getSafetyChecklist(familyId: string): Promise<SafetyChecklist>;
  addSafetyItem(familyId: string, input: CreateSafetyItemInput): Promise<SafetyItem>;
  toggleSafetyItem(familyId: string, itemId: string, userId: string): Promise<SafetyItem>;
  deleteSafetyItem(familyId: string, itemId: string): Promise<void>;

  // ── Vault ───────────────────────────────────────────────────────
  getVaultEntries(familyId: string): Promise<VaultEntry[]>;
  getVaultEntryById(familyId: string, entryId: string): Promise<VaultEntry | null>;
  createVaultEntry(familyId: string, input: CreateVaultEntryInput): Promise<VaultEntry>;
  updateVaultEntry(familyId: string, entryId: string, updates: UpdateVaultEntryInput): Promise<VaultEntry>;
  deleteVaultEntry(familyId: string, entryId: string): Promise<void>;
}
