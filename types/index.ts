import { FinancialModel, TransactionType } from "@prisma/client";

export type { FinancialModel, TransactionType };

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
