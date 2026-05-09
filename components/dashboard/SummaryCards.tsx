"use client";
import { TrendingUp, TrendingDown, Wallet } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface Props { income: number; expenses: number; net: number; }

export function SummaryCards({ income = 0, expenses = 0, net = 0 }: Props) {
  const cards = [
    { label: "Monthly Income",   value: income,   icon: TrendingUp,   color: "#22c55e", bg: "rgba(34,197,94,0.1)" },
    { label: "Monthly Expenses", value: expenses, icon: TrendingDown, color: "#ef4444", bg: "rgba(239,68,68,0.1)"  },
    { label: "Net Balance",      value: net,      icon: Wallet,       color: net >= 0 ? "#22c55e" : "#ef4444", bg: net >= 0 ? "rgba(34,197,94,0.1)" : "rgba(239,68,68,0.1)" },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {cards.map(({ label, value, icon: Icon, color, bg }) => (
        <div key={label} className="card p-5 animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm text-[var(--text-secondary)]">{label}</span>
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: bg }}>
              <Icon size={18} style={{ color }} />
            </div>
          </div>
          <p className={cn("text-2xl font-bold", value >= 0 ? "text-white" : "text-red-400")}>
            {formatCurrency(value)}
          </p>
        </div>
      ))}
    </div>
  );
}
