"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { getRoleChipClass, getRoleLabel } from "@/lib/role";

function getInitials(name) {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((part) => part[0]?.toUpperCase() || "").join("") || "U";
}

export default function Topbar({ onOpenNotifications }) {
  const { user, isAuthenticated, logout } = useAuth();
  const displayName = user?.name || "Guest User";
  const roleLabel = getRoleLabel(user?.role);

  return (
    <header className="fixed top-0 z-40 ml-64 flex h-20 w-[calc(100%-16rem)] items-center justify-between bg-background/80 px-8 backdrop-blur-xl">
      <div className="w-1/3">
        <div className="relative w-full">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-white/40">search</span>
          <input
            type="text"
            className="w-full rounded-full border-none bg-surface-container-lowest py-2 pl-10 pr-4 text-sm text-white placeholder-white/20 focus:ring-1 focus:ring-[#ff5722]/50"
            placeholder="Search subscriptions..."
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button className="relative text-white/60 transition-colors hover:text-white" onClick={onOpenNotifications}>
          <span className="material-symbols-outlined">notifications</span>
          <span className="absolute right-0 top-0 h-2 w-2 rounded-full bg-primary-container"></span>
        </button>

        <div className="flex items-center gap-3">
          <span className="text-right">
            <p className="text-sm font-semibold text-white">{displayName}</p>
            <div className="flex items-center justify-end gap-2">
              <p className="text-[0.65rem] uppercase tracking-tighter text-white/40">
                {isAuthenticated ? "Logged In" : "Not Logged In"}
              </p>
              {isAuthenticated ? (
                <span
                  className={`rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest ${getRoleChipClass(
                    roleLabel
                  )}`}
                >
                  {roleLabel}
                </span>
              ) : null}
            </div>
          </span>
          <Link href="/profile" className="flex h-10 w-10 items-center justify-center rounded-full border border-outline-variant/30 bg-surface-container-highest font-bold text-white">
            {getInitials(displayName)}
          </Link>
        </div>

        {isAuthenticated ? (
          <button
            onClick={logout}
            className="rounded-xl border border-error/40 bg-error/10 px-4 py-2 text-xs font-bold uppercase tracking-wider text-error transition-colors hover:bg-error/20"
          >
            Logout
          </button>
        ) : (
          <Link
            href="/sign-in"
            className="rounded-xl border border-primary/40 bg-primary/10 px-4 py-2 text-xs font-bold uppercase tracking-wider text-primary transition-colors hover:bg-primary/20"
          >
            Login
          </Link>
        )}
      </div>
    </header>
  );
}
