"use client";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { formatCurrency } from "@/lib/utils";

interface Props { data: unknown[]; }

export function ExpensePieChart({ data }: Props) {
  const chartData = (data as { name: string; color: string; totalSpent: number }[]).filter(
    (d) => d.totalSpent > 0
  );

  return (
    <div className="card p-5">
      <h3 className="text-sm font-semibold text-white mb-4">Expenses by Category</h3>
      {chartData.length === 0 ? (
        <div className="h-48 flex items-center justify-center text-[var(--text-muted)] text-sm">
          No expenses this month
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie
              data={chartData}
              dataKey="totalSpent"
              nameKey="name"
              cx="50%" cy="50%"
              innerRadius={55}
              outerRadius={80}
              paddingAngle={3}
            >
              {chartData.map((entry, i) => (
                <Cell key={i} fill={(entry as { color: string }).color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{ background: "#111827", border: "1px solid #1e2d45", borderRadius: "12px", fontSize: "13px" }}
              formatter={(v: number) => [formatCurrency(v), "Spent"]}
            />
            <Legend
              formatter={(value) => <span style={{ color: "#94a3b8", fontSize: "12px" }}>{value}</span>}
            />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
