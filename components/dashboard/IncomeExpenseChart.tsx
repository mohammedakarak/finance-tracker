"use client";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";

interface Props { data: unknown[]; }

const MONTH_NAMES = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

export function IncomeExpenseChart({ data }: Props) {
  const chartData = (data as { month: number; income: number; expenses: number }[]).map((d) => ({
    name: MONTH_NAMES[d.month - 1],
    Income:   d.income,
    Expenses: d.expenses,
  }));

  return (
    <div className="card p-5">
      <h3 className="text-sm font-semibold text-white mb-4">Income vs Expenses</h3>
      {chartData.length === 0 ? (
        <div className="h-48 flex items-center justify-center text-[var(--text-muted)] text-sm">
          No data yet
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={chartData} barGap={4}>
            <XAxis dataKey="name" tick={{ fill: "#94a3b8", fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
            <Tooltip
              contentStyle={{ background: "#111827", border: "1px solid #1e2d45", borderRadius: "12px", fontSize: "13px" }}
              labelStyle={{ color: "#f1f5f9" }}
              formatter={(v: number) => [`$${v.toFixed(2)}`, undefined]}
            />
            <Legend wrapperStyle={{ fontSize: "12px", color: "#94a3b8" }} />
            <Bar dataKey="Income"   fill="#22c55e" radius={[6,6,0,0]} />
            <Bar dataKey="Expenses" fill="#ef4444" radius={[6,6,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
