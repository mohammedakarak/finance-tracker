"use client";
import { useEffect, useState } from "react";
import { Header } from "@/components/layout/Header";
import { TrendingUp, PiggyBank, Target, Package, CheckCircle2 } from "lucide-react";
import { FINANCIAL_MODEL_LABELS, cn } from "@/lib/utils";

type User = { name: string; email: string; monthlyIncome: number; financialModel: string; currency: string };

const MODELS = [
  { id: "FIFTY_THIRTY_TWENTY", icon: TrendingUp, color: "#22c55e" },
  { id: "PAY_YOURSELF_FIRST",  icon: PiggyBank,  color: "#0ea5e9" },
  { id: "ZERO_BASED",          icon: Target,     color: "#f59e0b" },
  { id: "ENVELOPE",            icon: Package,    color: "#ec4899" },
];

export default function SettingsPage() {
  const [user, setUser]       = useState<User | null>(null);
  const [saving, setSaving]   = useState(false);
  const [saved, setSaved]     = useState(false);
  const [showWarning, setShowWarning] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/user").then((r) => r.json()).then(setUser);
  }, []);

  async function handleSave() {
    if (!user) return;
    setSaving(true);
    await fetch("/api/user", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: user.name, monthlyIncome: user.monthlyIncome, currency: user.currency }),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  async function confirmModelChange(newModel: string) {
    await fetch("/api/user", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ financialModel: newModel }),
    });
    setUser((u) => u ? { ...u, financialModel: newModel } : u);
    setShowWarning(null);
  }

  if (!user) return (
    <div className="flex-1 flex items-center justify-center">
      <div className="w-7 h-7 rounded-full border-2 border-[var(--accent)] border-t-transparent animate-spin" />
    </div>
  );

  return (
    <div className="flex-1 flex flex-col">
      <Header title="Settings" subtitle="Manage your account and preferences" />

      <div className="flex-1 p-6 overflow-auto max-w-2xl space-y-6">
        {/* Profile */}
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Profile</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-1.5">Name</label>
              <input value={user.name || ""} onChange={(e) => setUser({ ...user, name: e.target.value })} className="w-full bg-[var(--bg-elevated)] border border-[var(--border)] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[var(--accent)] transition-colors" />
            </div>
            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-1.5">Email</label>
              <input value={user.email} disabled className="w-full bg-[var(--bg-elevated)] border border-[var(--border)] rounded-xl px-4 py-2.5 text-sm text-[var(--text-muted)] cursor-not-allowed" />
            </div>
            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-1.5">Monthly Income</label>
              <input type="number" min="0" value={user.monthlyIncome} onChange={(e) => setUser({ ...user, monthlyIncome: Number(e.target.value) })} className="w-full bg-[var(--bg-elevated)] border border-[var(--border)] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[var(--accent)] transition-colors" />
            </div>
            <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 bg-[var(--accent)] hover:bg-green-400 text-black font-semibold px-5 py-2.5 rounded-xl text-sm transition-colors disabled:opacity-60">
              {saved ? <><CheckCircle2 size={15} /> Saved!</> : saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>

        {/* Financial Model */}
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-white mb-1">Financial Model</h3>
          <p className="text-xs text-[var(--text-secondary)] mb-4">Changing the model will recalculate your budget allocations.</p>
          <div className="grid grid-cols-2 gap-3">
            {MODELS.map(({ id, icon: Icon, color }) => (
              <button
                key={id}
                onClick={() => user.financialModel !== id && setShowWarning(id)}
                className={cn(
                  "flex items-center gap-3 p-3 rounded-xl border-2 text-left transition-all",
                  user.financialModel === id
                    ? "border-[var(--accent)] bg-[var(--accent-dim)]"
                    : "border-[var(--border)] hover:border-[var(--text-muted)]"
                )}
              >
                <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: color + "22" }}>
                  <Icon size={16} style={{ color }} />
                </div>
                <span className="text-xs font-medium text-white leading-tight">{FINANCIAL_MODEL_LABELS[id]}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Warning Dialog */}
      {showWarning && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="card w-full max-w-sm p-6 animate-fade-in">
            <h3 className="text-base font-semibold text-white mb-2">Change Financial Model?</h3>
            <p className="text-sm text-[var(--text-secondary)] mb-5">
              Switching to <strong className="text-white">{FINANCIAL_MODEL_LABELS[showWarning]}</strong> will
              recalculate your budget allocations. Your transaction history won&apos;t be affected.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setShowWarning(null)} className="flex-1 border border-[var(--border)] text-[var(--text-secondary)] py-2.5 rounded-xl text-sm">Cancel</button>
              <button onClick={() => confirmModelChange(showWarning)} className="flex-1 bg-[var(--accent)] hover:bg-green-400 text-black font-semibold py-2.5 rounded-xl text-sm transition-colors">Confirm</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
