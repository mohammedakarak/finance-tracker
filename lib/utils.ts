import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(date: Date | string) {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(date));
}

export function getCurrentMonthYear() {
  const now = new Date();
  return { month: now.getMonth() + 1, year: now.getFullYear() };
}

export const FINANCIAL_MODEL_LABELS: Record<string, string> = {
  FIFTY_THIRTY_TWENTY: "50/30/20 Rule",
  PAY_YOURSELF_FIRST: "Pay Yourself First",
  ZERO_BASED: "Zero-Based Budgeting",
  ENVELOPE: "Envelope Method",
};

export const DEFAULT_CATEGORIES = [
  { name: "Salary",        color: "#22c55e", icon: "briefcase",   isDefault: true },
  { name: "Food",          color: "#f97316", icon: "utensils",    isDefault: true },
  { name: "Rent",          color: "#6366f1", icon: "home",        isDefault: true },
  { name: "Transport",     color: "#0ea5e9", icon: "car",         isDefault: true },
  { name: "Entertainment", color: "#ec4899", icon: "gamepad-2",   isDefault: true },
  { name: "Health",        color: "#ef4444", icon: "heart-pulse", isDefault: true },
  { name: "Education",     color: "#8b5cf6", icon: "book-open",   isDefault: true },
  { name: "Other",         color: "#94a3b8", icon: "tag",         isDefault: true },
];
