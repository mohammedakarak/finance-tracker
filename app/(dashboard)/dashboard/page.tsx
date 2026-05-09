"use client";
import { useEffect, useState } from "react";
import { Header } from "@/components/layout/Header";
import { SummaryCards } from "@/components/dashboard/SummaryCards";
import { ExpensePieChart } from "@/components/dashboard/ExpensePieChart";
import { IncomeExpenseChart } from "@/components/dashboard/IncomeExpenseChart";
import { RecentTransactions } from "@/components/dashboard/RecentTransactions";
import { GoalsProgress } from "@/components/dashboard/GoalsProgress";

export default function DashboardPage() {
  const [data, setData]     = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const now = new Date();

  useEffect(() => {
    fetch(`/api/dashboard?month=${now.getMonth() + 1}&year=${now.getFullYear()}`)
      .then((r) => r.json())
      .then((d) => { setData(d); setLoading(false); });
  }, []);

  if (loading) return (
    <div className="flex-1 flex items-center justify-center">
      <div className="w-8 h-8 rounded-full border-2 border-[var(--accent)] border-t-transparent animate-spin" />
    </div>
  );

  return (
    <div className="flex-1 flex flex-col">
      <Header
        title="Dashboard"
        subtitle={now.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
      />
      <div className="flex-1 p-6 space-y-6 overflow-auto">
        <SummaryCards
          income={data?.monthlyIncome as number}
          expenses={data?.monthlyExpenses as number}
          net={data?.netBalance as number}
        />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <IncomeExpenseChart data={(data?.monthlyTrend as unknown[]) || []} />
          <ExpensePieChart data={(data?.categoryBreakdown as unknown[]) || []} />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <RecentTransactions transactions={(data?.recentTransactions as unknown[]) || []} />
          <GoalsProgress goals={(data?.goals as unknown[]) || []} />
        </div>
      </div>
    </div>
  );
}
