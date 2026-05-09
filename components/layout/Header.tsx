"use client";
import { useSession } from "next-auth/react";
import Image from "next/image";

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export function Header({ title, subtitle }: HeaderProps) {
  const { data: session } = useSession();

  return (
    <header className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)]">
      <div>
        <h1 style={{ fontFamily: "var(--font-display)" }} className="text-2xl text-white">
          {title}
        </h1>
        {subtitle && <p className="text-sm text-[var(--text-secondary)] mt-0.5">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-3">
        <div className="text-right hidden sm:block">
          <p className="text-sm font-medium text-white">{session?.user?.name}</p>
          <p className="text-xs text-[var(--text-muted)]">{session?.user?.email}</p>
        </div>
        {session?.user?.image ? (
          <Image
            src={session.user.image}
            alt="Avatar"
            width={36}
            height={36}
            className="rounded-full ring-2 ring-[var(--border)]"
          />
        ) : (
          <div className="w-9 h-9 rounded-full bg-[var(--accent-dim)] border border-[var(--accent)]/30 flex items-center justify-center text-[var(--accent)] text-sm font-semibold">
            {session?.user?.name?.[0]?.toUpperCase() || "U"}
          </div>
        )}
      </div>
    </header>
  );
}
