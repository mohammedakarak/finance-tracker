"use client";
import { useEffect, useState, useCallback } from "react";
import { Header } from "@/components/layout/Header";
import { formatCurrency } from "@/lib/utils";
import { Pencil, Check, X } from "lucide-react";

type BudgetItem = { id: string; amount: number; spent: number; category: { id: string; name: string; color: string } };
type Cat = { id: string; name: string; color: string };

export default function BudgetPage() {
  const [budgets, setBudgets]   = useState<BudgetItem[]>([]);
  const [cats, setCats]         = useState<Cat[]>([]);
  const [loading, setLoading]   = useState(true);
  const [editing, setEditing]   = useState<string | null>(null);
  const [editVal, setEditVal]   = useState("");
  const now = new Date();

  const load = useCallback(async () => {
    const [b, c] = await Promise.all([
      fetch(`/api/budget?month=${now.getMonth() + 1}&year=${now.getFullYear()}`).then((r) => r.json()),
      fetch("/api/categories").then((r) => r.json()),
    ]);
    setBudgets(b);
    setCats(c);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  async function saveBudget(categoryId: string) {
    await fetch("/api/budget", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ categoryId, amount: Number(editVal), month: now.getMonth() + 1, year: now.getFullYear() }),
    });
    setEditing(null);
    load();
  }

  const unbudgeted = cats.filter((c) => !budgets.find((b) => b.category.id === c.id));

  return (
    <div className="flex-1 flex flex-col">
      <Header title="Budget" subtitle={now.toLocaleDateString("en-US", { month: "long", year: "numeric" })} />

      <div className="flex-1 p-6 overflow-auto">
        {loading ? (
          <div className="flex justify-center py-20"><div className="w-7 h-7 rounded-full border-2 border-[var(--accent)] border-t-transparent animate-spin" /></div>
        ) : (
          <div className="space-y-3 max-w-2xl">
            {/* Budgeted categories */}
            {budgets.map((b) => {
              const pct  = Math.min(100, Math.round((b.spent / b.amount) * 100));
              const over = b.spent > b.amount;
              return (
                <div key={b.id} className="card p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ background: b.category.color }} />
                      <span className="text-sm font-medium text-white">{b.category.name}</span>
                    </div>
                    {editing === b.category.id ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="number" value={editVal} onChange={(e) => setEditVal(e.target.value)}
                          className="w-24 bg-[var(--bg-elevated)] border border-[var(--border)] rounded-lg px-2 py-1 text-xs text-white focus:outline-none focus:border-[var(--accent)]"
                        />
                        <button onClick={() => saveBudget(b.category.id)} className="text-[var(--accent)]"><Check size={14} /></button>
                        <button onClick={() => setEditing(null)} className="text-[var(--text-muted)]"><X size={14} /></button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-3">
                        <span className={`text-xs ${over ? "text-red-400" : "text-[var(--text-secondary)]"}`}>
                          {formatCurrency(b.spent)} / {formatCurrency(b.amount)}
                        </span>
                        <button onClick={() => { setEditing(b.category.id); setEditVal(b.amount.toString()); }} className="text-[var(--text-muted)] hover:text-white"><Pencil size={13} /></button>
                      </div>
                    )}
                  </div>
                  <div className="h-1.5 bg-[var(--bg-elevated)] rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: over ? "#ef4444" : b.category.color }} />
                  </div>
                  {over && <p className="text-xs text-red-400 mt-1">Over budget by {formatCurrency(b.spent - b.amount)}</p>}
                </div>
              );
            })}

            {/* Unbudgeted categories */}
            {unbudgeted.length > 0 && (
              <>
                <p className="text-xs text-[var(--text-muted)] pt-2">Categories without a budget:</p>
                {unbudgeted.map((c) => (
                  <div key={c.id} className="card p-4 border-dashed">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ background: c.color }} />
                        <span className="text-sm text-[var(--text-secondary)]">{c.name}</span>
                      </div>
                      {editing === c.id ? (
                        <div className="flex items-center gap-2">
                          <input type="number" value={editVal} onChange={(e) => setEditVal(e.target.value)} placeholder="Budget amount" className="w-28 bg-[var(--bg-elevated)] border border-[var(--border)] rounded-lg px-2 py-1 text-xs text-white focus:outline-none focus:border-[var(--accent)]" />
                          <button onClick={() => saveBudget(c.id)} className="text-[var(--accent)]"><Check size={14} /></button>
                          <button onClick={() => setEditing(null)} className="text-[var(--text-muted)]"><X size={14} /></button>
                        </div>
                      ) : (
                        <button onClick={() => { setEditing(c.id); setEditVal(""); }} className="text-xs text-[var(--accent)] hover:underline">Set budget</button>
                      )}
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
