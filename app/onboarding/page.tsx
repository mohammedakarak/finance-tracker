"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { TrendingUp, PiggyBank, Target, Package } from "lucide-react";
import { cn } from "@/lib/utils";

const MODELS = [
  {
    id: "FIFTY_THIRTY_TWENTY",
    label: "50/30/20 Rule",
    icon: TrendingUp,
    color: "#22c55e",
    description: "50% needs · 30% wants · 20% savings",
    tag: "Most Popular",
  },
  {
    id: "PAY_YOURSELF_FIRST",
    label: "Pay Yourself First",
    icon: PiggyBank,
    color: "#0ea5e9",
    description: "Save first, spend what's left",
    tag: "Millionaire Method",
  },
  {
    id: "ZERO_BASED",
    label: "Zero-Based Budget",
    icon: Target,
    color: "#f59e0b",
    description: "Every dollar has a purpose",
    tag: "Fortune 500",
  },
  {
    id: "ENVELOPE",
    label: "Envelope Method",
    icon: Package,
    color: "#ec4899",
    description: "Digital cash envelopes per category",
    tag: "Classic",
  },
];

export default function OnboardingPage() {
  const router  = useRouter();
  const [selected, setSelected] = useState("FIFTY_THIRTY_TWENTY");
  const [income, setIncome]     = useState("");
  const [loading, setLoading]   = useState(false);

  async function handleStart() {
    if (!income) return;
    setLoading(true);
    await fetch("/api/user", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ financialModel: selected, monthlyIncome: Number(income) }),
    });
    router.push("/dashboard");
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] flex items-center justify-center p-6">
      <div className="w-full max-w-2xl animate-fade-in">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-[var(--accent)] flex items-center justify-center">
              <TrendingUp size={16} className="text-black" />
            </div>
            <span style={{ fontFamily: "var(--font-display)" }} className="text-lg text-white">FinTrack</span>
          </div>
          <h1 style={{ fontFamily: "var(--font-display)" }} className="text-3xl text-white mb-2">
            Choose your financial model
          </h1>
          <p className="text-[var(--text-secondary)]">
            This determines how your budget is structured. You can change it anytime.
          </p>
        </div>

        {/* Model Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
          {MODELS.map(({ id, label, icon: Icon, color, description, tag }) => (
            <button
              key={id}
              onClick={() => setSelected(id)}
              className={cn(
                "text-left p-4 rounded-2xl border-2 transition-all",
                selected === id
                  ? "border-[var(--accent)] bg-[var(--accent-dim)]"
                  : "border-[var(--border)] bg-[var(--bg-card)] hover:border-[var(--text-muted)]"
              )}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: color + "22" }}>
                  <Icon size={18} style={{ color }} />
                </div>
                <span className="text-xs px-2 py-0.5 rounded-full bg-[var(--bg-elevated)] text-[var(--text-secondary)]">
                  {tag}
                </span>
              </div>
              <p className="text-sm font-semibold text-white mb-1">{label}</p>
              <p className="text-xs text-[var(--text-secondary)]">{description}</p>
            </button>
          ))}
        </div>

        {/* Monthly Income */}
        <div className="card p-5 mb-6">
          <label className="block text-sm font-medium text-white mb-2">Monthly Income</label>
          <p className="text-xs text-[var(--text-secondary)] mb-3">
            Used to calculate your budget allocations automatically.
          </p>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] text-sm">$</span>
            <input
              type="number"
              min="0"
              value={income}
              onChange={(e) => setIncome(e.target.value)}
              placeholder="5,000"
              className="w-full bg-[var(--bg-elevated)] border border-[var(--border)] rounded-xl pl-8 pr-4 py-2.5 text-sm text-white placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] transition-colors"
            />
          </div>
        </div>

        <button
          onClick={handleStart}
          disabled={!income || loading}
          className="w-full bg-[var(--accent)] hover:bg-green-400 text-black font-semibold py-3 rounded-xl text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "Setting up..." : "Get Started →"}
        </button>
      </div>
    </div>
  );
}
