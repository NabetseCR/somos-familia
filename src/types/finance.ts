// ─── Finance Types ──────────────────────────────────────────────────

export type TransactionType = "income" | "expense";

export type TransactionCategory =
  | "salary"
  | "freelance"
  | "investment"
  | "food"
  | "housing"
  | "transport"
  | "education"
  | "health"
  | "entertainment"
  | "services"
  | "shopping"
  | "other";

export const EXPENSE_CATEGORIES: { value: TransactionCategory; label: string; emoji: string }[] = [
  { value: "food", label: "Alimentación", emoji: "🍽️" },
  { value: "housing", label: "Vivienda", emoji: "🏠" },
  { value: "transport", label: "Transporte", emoji: "🚗" },
  { value: "education", label: "Educación", emoji: "📚" },
  { value: "health", label: "Salud", emoji: "💊" },
  { value: "entertainment", label: "Entretenimiento", emoji: "🎬" },
  { value: "services", label: "Servicios", emoji: "📡" },
  { value: "shopping", label: "Compras", emoji: "🛍️" },
  { value: "other", label: "Otros", emoji: "📌" },
];

export const INCOME_CATEGORIES: { value: TransactionCategory; label: string; emoji: string }[] = [
  { value: "salary", label: "Salario", emoji: "💼" },
  { value: "freelance", label: "Freelance", emoji: "🔧" },
  { value: "investment", label: "Inversiones", emoji: "📈" },
  { value: "other", label: "Otros", emoji: "📌" },
];

export interface Transaction {
  id: string;
  amount: number;
  type: TransactionType;
  category: TransactionCategory;
  description: string;
  date: string;
  createdBy: string;
  createdAt: string;
}

export interface Budget {
  id: string;
  month: string;
  category: TransactionCategory;
  limit: number;
  spent: number;
  createdAt: string;
}

export type SavingsGoalCategory = "vacation" | "emergency" | "education" | "housing" | "other";

export const GOAL_CATEGORIES: { value: SavingsGoalCategory; label: string; emoji: string }[] = [
  { value: "vacation", label: "Vacaciones", emoji: "✈️" },
  { value: "emergency", label: "Emergencias", emoji: "🆘" },
  { value: "education", label: "Educación", emoji: "🎓" },
  { value: "housing", label: "Vivienda", emoji: "🏡" },
  { value: "other", label: "Otros", emoji: "🎯" },
];

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string | null;
  category: SavingsGoalCategory;
  createdBy: string;
  createdAt: string;
}

export interface FinanceSummary {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  transactions: Transaction[];
  budgets: Budget[];
  savingsGoals: SavingsGoal[];
}

export interface CreateTransactionInput {
  familyId: string;
  amount: number;
  type: TransactionType;
  category: TransactionCategory;
  description: string;
  date: string;
}

export interface CreateBudgetInput {
  familyId: string;
  month: string;
  category: TransactionCategory;
  limit: number;
}

export interface CreateSavingsGoalInput {
  familyId: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string | null;
  category: SavingsGoalCategory;
}
