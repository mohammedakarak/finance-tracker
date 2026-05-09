"use client";
import Link from "next/link";
import { formatCurrency, formatDate } from "@/lib/utils";
import { ArrowUpRight } from "lucide-react";

interface Props { transactions: unknown[]; }

export function RecentTransactions({ transactions }: Props) {
  type Tx = { id: string; amount: number; type: string; date: string; description: string | null; category: { name: string; color: string } };
  const txs = transactions as Tx[];

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-white">Recent Transactions</h3>
        <Link href="/transactions" className="text-xs text-[var(--accent)] hover:underline flex items-center gap-1">
          View all <ArrowUpRight size={12} />
        </Link>
      </div>

      {txs.length === 0 ? (
        <div className="py-8 text-center text-[var(--text-muted)] text-sm">No transactions yet</div>
      ) : (
        <div className="space-y-3">
          {txs.map((tx) => (
            <div key={tx.id} className="flex items-center gap-3">
              <div
                className="w-8 h-8 rounded-lg flex-shrink-0"
                style={{ background: tx.category.color + "22" }}
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-white truncate">{tx.description || tx.category.name}</p>
                <p className="text-xs text-[var(--text-muted)]">{formatDate(tx.date)}</p>
              </div>
              <span className={`text-sm font-semibold tabular-nums ${tx.type === "INCOME" ? "income-color" : "expense-color"}`}>
                {tx.type === "INCOME" ? "+" : "-"}{formatCurrency(tx.amount)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
