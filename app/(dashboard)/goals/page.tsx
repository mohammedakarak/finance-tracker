"use client";
import { useEffect, useState, useCallback } from "react";
import { Header } from "@/components/layout/Header";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Plus, Target, Pencil, Trash2, PlusCircle } from "lucide-react";

type Goal = { id: string; name: string; targetAmount: number; currentAmount: number; deadline: string | null; color: string };

const COLORS = ["#22c55e","#0ea5e9","#f59e0b","#ec4899","#8b5cf6","#ef4444"];

export default function GoalsPage() {
  const [goals, setGoals]       = useState<Goal[]>([]);
  const [loading, setLoading]   = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing]   = useState<Goal | null>(null);
  const [addFunds, setAddFunds] = useState<{ goal: Goal; amount: string } | null>(null);
  const [form, setForm] = useState({ name: "", targetAmount: "", deadline: "", color: COLORS[0] });

  const load = useCallback(async () => {
    const data = await fetch("/api/goals").then((r) => r.json());
    setGoals(data);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  function openEdit(g: Goal) {
    setEditing(g);
    setForm({ name: g.name, targetAmount: g.targetAmount.toString(), deadline: g.deadline?.split("T")[0] || "", color: g.color });
    setShowForm(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const url    = editing ? `/api/goals/${editing.id}` : "/api/goals";
    const method = editing ? "PATCH" : "POST";
    await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    setShowForm(false); setEditing(null);
    setForm({ name: "", targetAmount: "", deadline: "", color: COLORS[0] });
    load();
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this goal?")) return;
    await fetch(`/api/goals/${id}`, { method: "DELETE" });
    load();
  }

  async function handleAddFunds(e: React.FormEvent) {
    e.preventDefault();
    if (!addFunds) return;
    const newAmount = addFunds.goal.currentAmount + Number(addFunds.amount);
    await fetch(`/api/goals/${addFunds.goal.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentAmount: newAmount }),
    });
    setAddFunds(null);
    load();
  }

  const pct = (g: Goal) => Math.min(100, Math.round((g.currentAmount / g.targetAmount) * 100));

  return (
    <div className="flex-1 flex flex-col">
      <Header title="Savings Goals" subtitle="Work toward your financial targets" />

      <div className="flex-1 p-6 overflow-auto">
        <div className="flex justify-end mb-6">
          <button
            onClick={() => { setEditing(null); setForm({ name: "", targetAmount: "", deadline: "", color: COLORS[0] }); setShowForm(true); }}
            className="flex items-center gap-2 bg-[var(--accent)] hover:bg-green-400 text-black text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors"
          >
            <Plus size={16} /> New Goal
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><div className="w-7 h-7 rounded-full border-2 border-[var(--accent)] border-t-transparent animate-spin" /></div>
        ) : goals.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <Target size={40} className="text-[var(--text-muted)]" />
            <p className="text-[var(--text-secondary)] text-sm">No goals yet. Create your first savings goal!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {goals.map((g) => (
              <div key={g.id} className="card p-5 animate-fade-in">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="text-sm font-semibold text-white">{g.name}</p>
                    {g.deadline && <p className="text-xs text-[var(--text-muted)] mt-0.5">Deadline: {formatDate(g.deadline)}</p>}
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => openEdit(g)} className="p-1.5 text-[var(--text-muted)] hover:text-white transition-colors"><Pencil size={13} /></button>
                    <button onClick={() => handleDelete(g.id)} className="p-1.5 text-[var(--text-muted)] hover:text-red-400 transition-colors"><Trash2 size={13} /></button>
                  </div>
                </div>

                <div className="mb-3">
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-[var(--text-secondary)]">{formatCurrency(g.currentAmount)}</span>
                    <span className="text-[var(--text-muted)]">{formatCurrency(g.targetAmount)}</span>
                  </div>
                  <div className="h-2 bg-[var(--bg-elevated)] rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct(g)}%`, background: g.color }} />
                  </div>
                  <p className="text-xs text-[var(--text-muted)] mt-1">{pct(g)}% complete</p>
                </div>

                <button
                  onClick={() => setAddFunds({ goal: g, amount: "" })}
                  className="w-full flex items-center justify-center gap-1.5 text-xs font-medium py-2 rounded-lg border border-[var(--border)] text-[var(--text-secondary)] hover:text-white hover:border-[var(--text-muted)] transition-colors"
                >
                  <PlusCircle size={13} /> Add Funds
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Goal Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="card w-full max-w-md animate-fade-in">
            <div className="flex items-center justify-between p-5 border-b border-[var(--border)]">
              <h2 className="text-base font-semibold text-white">{editing ? "Edit Goal" : "New Goal"}</h2>
              <button onClick={() => setShowForm(false)} className="text-[var(--text-muted)] hover:text-white">✕</button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-4">
              <div>
                <label className="block text-xs text-[var(--text-secondary)] mb-1.5">Goal Name</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Emergency Fund" className="w-full bg-[var(--bg-elevated)] border border-[var(--border)] rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] transition-colors" />
              </div>
              <div>
                <label className="block text-xs text-[var(--text-secondary)] mb-1.5">Target Amount</label>
                <input required type="number" min="1" value={form.targetAmount} onChange={(e) => setForm({ ...form, targetAmount: e.target.value })} placeholder="10,000" className="w-full bg-[var(--bg-elevated)] border border-[var(--border)] rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] transition-colors" />
              </div>
              <div>
                <label className="block text-xs text-[var(--text-secondary)] mb-1.5">Deadline (optional)</label>
                <input type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} className="w-full bg-[var(--bg-elevated)] border border-[var(--border)] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[var(--accent)] transition-colors" />
              </div>
              <div>
                <label className="block text-xs text-[var(--text-secondary)] mb-2">Color</label>
                <div className="flex gap-2">{COLORS.map((c) => <button key={c} type="button" onClick={() => setForm({ ...form, color: c })} className={`w-7 h-7 rounded-full transition-transform ${form.color === c ? "scale-125 ring-2 ring-white/50" : ""}`} style={{ background: c }} />)}</div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 border border-[var(--border)] text-[var(--text-secondary)] py-2.5 rounded-xl text-sm">Cancel</button>
                <button type="submit" className="flex-1 bg-[var(--accent)] hover:bg-green-400 text-black font-semibold py-2.5 rounded-xl text-sm transition-colors">{editing ? "Update" : "Create"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Funds Modal */}
      {addFunds && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="card w-full max-w-sm animate-fade-in p-6">
            <h2 className="text-base font-semibold text-white mb-4">Add Funds — {addFunds.goal.name}</h2>
            <form onSubmit={handleAddFunds} className="space-y-4">
              <input required type="number" min="0.01" step="0.01" value={addFunds.amount} onChange={(e) => setAddFunds({ ...addFunds, amount: e.target.value })} placeholder="Amount to add" className="w-full bg-[var(--bg-elevated)] border border-[var(--border)] rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] transition-colors" />
              <div className="flex gap-3">
                <button type="button" onClick={() => setAddFunds(null)} className="flex-1 border border-[var(--border)] text-[var(--text-secondary)] py-2.5 rounded-xl text-sm">Cancel</button>
                <button type="submit" className="flex-1 bg-[var(--accent)] hover:bg-green-400 text-black font-semibold py-2.5 rounded-xl text-sm transition-colors">Add</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
