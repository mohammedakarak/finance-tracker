"use client";
import React, { useEffect, useState } from "react";
import { Header } from "@/components/layout/Header";
import { formatCurrency, FINANCIAL_MODEL_LABELS } from "@/lib/utils";
import { TrendingUp, PiggyBank, Target, Package } from "lucide-react";

type User = { monthlyIncome: number; financialModel: string };

export default function ModelPage() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    fetch("/api/user").then((r) => r.json()).then(setUser);
  }, []);

  if (!user) return (
    <div className="flex-1 flex items-center justify-center">
      <div className="w-7 h-7 rounded-full border-2 border-[var(--accent)] border-t-transparent animate-spin" />
    </div>
  );

  const income = user.monthlyIncome;

  const models: Record<string, React.ReactNode> = {
    FIFTY_THIRTY_TWENTY: (
      <div className="space-y-3">
        <p className="text-sm text-[var(--text-secondary)] mb-4">Your income is automatically split across three buckets:</p>
        {[
          { label: "Needs",        pct: 50, color: "#22c55e", desc: "Rent, food, transport, bills" },
          { label: "Wants",        pct: 30, color: "#0ea5e9", desc: "Entertainment, dining out, travel" },
          { label: "Savings/Debt", pct: 20, color: "#f59e0b", desc: "Emergency fund, investments, debt repayment" },
        ].map(({ label, pct, color, desc }) => (
          <div key={label} className="card-elevated p-4">
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-medium text-white">{label} — {pct}%</span>
              <span className="text-sm font-bold" style={{ color }}>{formatCurrency(income * pct / 100)}</span>
            </div>
            <p className="text-xs text-[var(--text-secondary)] mb-2">{desc}</p>
            <div className="h-1.5 bg-[var(--bg)] rounded-full"><div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} /></div>
          </div>
        ))}
      </div>
    ),
    PAY_YOURSELF_FIRST: (
      <div className="space-y-3">
        <p className="text-sm text-[var(--text-secondary)] mb-4">Save first — spend what&apos;s left:</p>
        {[
          { label: "Savings First", pct: 20, color: "#0ea5e9", desc: "Deducted immediately upon receiving income" },
          { label: "Available to Spend", pct: 80, color: "#22c55e", desc: "All remaining income for expenses & wants" },
        ].map(({ label, pct, color, desc }) => (
          <div key={label} className="card-elevated p-4">
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-medium text-white">{label} — {pct}%</span>
              <span className="text-sm font-bold" style={{ color }}>{formatCurrency(income * pct / 100)}</span>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">{desc}</p>
          </div>
        ))}
      </div>
    ),
    ZERO_BASED: (
      <div className="space-y-3">
        <p className="text-sm text-[var(--text-secondary)] mb-2">Every dollar must have a purpose. Income − all allocations = $0.</p>
        <div className="card-elevated p-4">
          <p className="text-sm font-medium text-white mb-1">Total to Allocate</p>
          <p className="text-2xl font-bold text-[var(--accent)]">{formatCurrency(income)}</p>
          <p className="text-xs text-[var(--text-secondary)] mt-1">Go to Budget to assign every dollar a category.</p>
        </div>
      </div>
    ),
    ENVELOPE: (
      <div className="space-y-3">
        <p className="text-sm text-[var(--text-secondary)] mb-2">Divide income into digital envelopes. Once an envelope is empty, spending stops.</p>
        <div className="card-elevated p-4">
          <p className="text-sm font-medium text-white mb-1">Total to Envelope</p>
          <p className="text-2xl font-bold text-[var(--accent)]">{formatCurrency(income)}</p>
          <p className="text-xs text-[var(--text-secondary)] mt-1">Create envelopes in Budget to get started.</p>
        </div>
      </div>
    ),
  };

  const icons: Record<string, React.ReactNode> = {
    FIFTY_THIRTY_TWENTY: <TrendingUp size={20} className="text-black" />,
    PAY_YOURSELF_FIRST:  <PiggyBank size={20} className="text-black" />,
    ZERO_BASED:          <Target size={20} className="text-black" />,
    ENVELOPE:            <Package size={20} className="text-black" />,
  };

  return (
    <div className="flex-1 flex flex-col">
      <Header title="My Financial Model" subtitle="How your money is structured" />
      <div className="flex-1 p-6 overflow-auto max-w-2xl">
        <div className="card p-5 mb-5">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-9 h-9 rounded-xl bg-[var(--accent)] flex items-center justify-center">
              {icons[user.financialModel]}
            </div>
            <div>
              <p className="text-base font-semibold text-white">{FINANCIAL_MODEL_LABELS[user.financialModel]}</p>
              <p className="text-xs text-[var(--text-secondary)]">Monthly income: {formatCurrency(income)}</p>
            </div>
          </div>
        </div>
        {models[user.financialModel]}
        <p className="text-xs text-[var(--text-muted)] mt-6">To change your model, go to <a href="/settings" className="text-[var(--accent)] hover:underline">Settings</a>.</p>
      </div>
    </div>
  );
}
