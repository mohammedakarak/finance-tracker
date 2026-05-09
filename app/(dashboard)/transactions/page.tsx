"use client";
import { useEffect, useState, useCallback } from "react";
import { Header } from "@/components/layout/Header";
import { TransactionForm } from "@/components/transactions/TransactionForm";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Plus, Pencil, Trash2, Search } from "lucide-react";

type Tx = { id: string; amount: number; type: string; date: string; description: string | null; category: { id: string; name: string; color: string } };

export default function TransactionsPage() {
  const [txs, setTxs]           = useState<Tx[]>([]);
  const [loading, setLoading]   = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing]   = useState<Tx | null>(null);
  const [search, setSearch]     = useState("");
  const [typeFilter, setType]   = useState("");
  const now = new Date();

  const load = useCallback(async () => {
    const params = new URLSearchParams({
      month: String(now.getMonth() + 1),
      year:  String(now.getFullYear()),
      ...(typeFilter && { type: typeFilter }),
      ...(search     && { search }),
    });
    const data = await fetch(`/api/transactions?${params}`).then((r) => r.json());
    setTxs(data);
    setLoading(false);
  }, [typeFilter, search]);

  useEffect(() => { load(); }, [load]);

  async function handleDelete(id: string) {
    if (!confirm("Delete this transaction?")) return;
    await fetch(`/api/transactions/${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="flex-1 flex flex-col">
      <Header title="Transactions" subtitle="Track every dollar in and out" />

      <div className="flex-1 p-6 overflow-auto">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search transactions..."
              className="w-full bg-[var(--bg-card)] border border-[var(--border)] rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] transition-colors"
            />
          </div>
          <select
            value={typeFilter}
            onChange={(e) => setType(e.target.value)}
            className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[var(--accent)] transition-colors"
          >
            <option value="">All Types</option>
            <option value="INCOME">Income</option>
            <option value="EXPENSE">Expense</option>
          </select>
          <button
            onClick={() => { setEditing(null); setShowForm(true); }}
            className="flex items-center gap-2 bg-[var(--accent)] hover:bg-green-400 text-black text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors whitespace-nowrap"
          >
            <Plus size={16} /> Add Transaction
          </button>
        </div>

        {/* Table */}
        <div className="card overflow-hidden">
          {loading ? (
            <div className="p-10 flex justify-center">
              <div className="w-7 h-7 rounded-full border-2 border-[var(--accent)] border-t-transparent animate-spin" />
            </div>
          ) : txs.length === 0 ? (
            <div className="p-10 text-center text-[var(--text-muted)] text-sm">No transactions found</div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-[var(--border)]">
                  {["Date","Category","Description","Type","Amount",""].map((h) => (
                    <th key={h} className="text-left text-xs text-[var(--text-muted)] font-medium px-4 py-3 first:pl-5 last:pr-5">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {txs.map((tx) => (
                  <tr key={tx.id} className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--bg-elevated)] transition-colors">
                    <td className="px-4 py-3 pl-5 text-sm text-[var(--text-secondary)] whitespace-nowrap">{formatDate(tx.date)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ background: tx.category.color }} />
                        <span className="text-sm text-white">{tx.category.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-[var(--text-secondary)] max-w-xs truncate">{tx.description || "—"}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${tx.type === "INCOME" ? "bg-green-500/10 text-green-400" : "bg-red-500/10 text-red-400"}`}>
                        {tx.type.charAt(0) + tx.type.slice(1).toLowerCase()}
                      </span>
                    </td>
                    <td className={`px-4 py-3 text-sm font-semibold tabular-nums ${tx.type === "INCOME" ? "income-color" : "expense-color"}`}>
                      {tx.type === "INCOME" ? "+" : "-"}{formatCurrency(tx.amount)}
                    </td>
                    <td className="px-4 py-3 pr-5">
                      <div className="flex items-center gap-2 justify-end">
                        <button onClick={() => { setEditing(tx); setShowForm(true); }} className="text-[var(--text-muted)] hover:text-white transition-colors p-1">
                          <Pencil size={14} />
                        </button>
                        <button onClick={() => handleDelete(tx.id)} className="text-[var(--text-muted)] hover:text-red-400 transition-colors p-1">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {showForm && (
        <TransactionForm
          initial={editing}
          onClose={() => { setShowForm(false); setEditing(null); }}
          onSave={() => { setShowForm(false); setEditing(null); load(); }}
        />
      )}
    </div>
  );
}
