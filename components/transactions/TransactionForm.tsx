"use client";
import { useEffect, useState } from "react";
import { X } from "lucide-react";

type Tx = { id: string; amount: number; type: string; date: string; description: string | null; category: { id: string; name: string; color: string } };
type Cat = { id: string; name: string; color: string };

interface Props {
  initial: Tx | null;
  onClose: () => void;
  onSave: () => void;
}

export function TransactionForm({ initial, onClose, onSave }: Props) {
  const [cats, setCats] = useState<Cat[]>([]);
  const [form, setForm] = useState({
    amount:      initial?.amount?.toString() || "",
    type:        initial?.type        || "EXPENSE",
    categoryId:  initial?.category?.id || "",
    date:        initial?.date ? initial.date.split("T")[0] : new Date().toISOString().split("T")[0],
    description: initial?.description || "",
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/categories").then((r) => r.json()).then(setCats);
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const url    = initial ? `/api/transactions/${initial.id}` : "/api/transactions";
    const method = initial ? "PATCH" : "POST";

    await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    onSave();
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="card w-full max-w-md animate-fade-in">
        <div className="flex items-center justify-between p-5 border-b border-[var(--border)]">
          <h2 className="text-base font-semibold text-white">
            {initial ? "Edit Transaction" : "Add Transaction"}
          </h2>
          <button onClick={onClose} className="text-[var(--text-muted)] hover:text-white transition-colors">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Type toggle */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-[var(--bg-elevated)] rounded-xl">
            {["EXPENSE", "INCOME"].map((t) => (
              <button
                key={t} type="button"
                onClick={() => setForm({ ...form, type: t })}
                className={`py-2 rounded-lg text-sm font-medium transition-all ${form.type === t ? (t === "INCOME" ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400") : "text-[var(--text-secondary)]"}`}
              >
                {t.charAt(0) + t.slice(1).toLowerCase()}
              </button>
            ))}
          </div>

          <div>
            <label className="block text-xs text-[var(--text-secondary)] mb-1.5">Amount</label>
            <input
              type="number" min="0.01" step="0.01" required
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              placeholder="0.00"
              className="w-full bg-[var(--bg-elevated)] border border-[var(--border)] rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs text-[var(--text-secondary)] mb-1.5">Category</label>
            <select
              required value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              className="w-full bg-[var(--bg-elevated)] border border-[var(--border)] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[var(--accent)] transition-colors"
            >
              <option value="">Select category</option>
              {cats.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs text-[var(--text-secondary)] mb-1.5">Date</label>
            <input
              type="date" required
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="w-full bg-[var(--bg-elevated)] border border-[var(--border)] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[var(--accent)] transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs text-[var(--text-secondary)] mb-1.5">Description (optional)</label>
            <input
              type="text"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="What was this for?"
              className="w-full bg-[var(--bg-elevated)] border border-[var(--border)] rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] transition-colors"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 border border-[var(--border)] text-[var(--text-secondary)] hover:text-white py-2.5 rounded-xl text-sm transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="flex-1 bg-[var(--accent)] hover:bg-green-400 text-black font-semibold py-2.5 rounded-xl text-sm transition-colors disabled:opacity-60">
              {loading ? "Saving..." : initial ? "Update" : "Add"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
