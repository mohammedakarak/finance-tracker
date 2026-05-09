"use client";
import Link from "next/link";
import { formatCurrency } from "@/lib/utils";
import { ArrowUpRight } from "lucide-react";

interface Props { goals: unknown[]; }

export function GoalsProgress({ goals }: Props) {
  type Goal = { id: string; name: string; targetAmount: number; currentAmount: number; percentage: number; color: string };
  const gs = goals as Goal[];

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-white">Savings Goals</h3>
        <Link href="/goals" className="text-xs text-[var(--accent)] hover:underline flex items-center gap-1">
          View all <ArrowUpRight size={12} />
        </Link>
      </div>

      {gs.length === 0 ? (
        <div className="py-8 text-center text-[var(--text-muted)] text-sm">No goals yet</div>
      ) : (
        <div className="space-y-4">
          {gs.slice(0, 4).map((g) => (
            <div key={g.id}>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-sm text-white">{g.name}</span>
                <span className="text-xs text-[var(--text-secondary)]">
                  {formatCurrency(g.currentAmount)} / {formatCurrency(g.targetAmount)}
                </span>
              </div>
              <div className="h-1.5 bg-[var(--bg-elevated)] rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{ width: `${g.percentage}%`, background: g.color }}
                />
              </div>
              <p className="text-xs text-[var(--text-muted)] mt-1">{g.percentage}% complete</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
