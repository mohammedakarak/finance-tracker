export enum FinancialModel {
  FIFTY_THIRTY_TWENTY = "FIFTY_THIRTY_TWENTY",
  PAY_YOURSELF_FIRST = "PAY_YOURSELF_FIRST",
  ZERO_BASED = "ZERO_BASED",
  ENVELOPE = "ENVELOPE"
}

export enum TransactionType {
  INCOME = "INCOME",
  EXPENSE = "EXPENSE"
}

export interface TransactionWithCategory {
  id: string;
  amount: number;
  type: TransactionType;
  date: Date;
  description: string | null;
  category: {
    id: string;
    name: string;
    color: string;
    icon: string;
  };
}

export interface CategoryWithStats {
  id: string;
  name: string;
  color: string;
  icon: string;
  totalSpent: number;
  budget?: number;
}

export interface MonthlyStats {
  month: number;
  year: number;
  totalIncome: number;
  totalExpenses: number;
  net: number;
}

export interface GoalWithProgress {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: Date | null;
  color: string;
  percentage: number;
}

export interface DashboardData {
  monthlyIncome: number;
  monthlyExpenses: number;
  netBalance: number;
  recentTransactions: TransactionWithCategory[];
  categoryBreakdown: CategoryWithStats[];
  monthlyTrend: MonthlyStats[];
  goals: GoalWithProgress[];
}
