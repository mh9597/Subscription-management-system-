"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { subscriptions as subsAPI } from "@/lib/api";
import { formatStatusLabel, normalizeStatus } from "@/lib/status";
import { EmptyState, StatusBadge } from "@/components/dashboard-ui";
import { formatDisplayCurrencyFromUSD } from "@/lib/currency";
import { useAppPreferences } from "@/context/AppPreferencesContext";

const subColors = ["#ff5722", "#1DB954", "#E50914", "#0071e3", "#1DA1F2", "#74aa9c", "#FF9900", "#7B68EE"];
const subIcons = ["design_services", "music_note", "movie", "cloud", "star", "bolt", "video_library", "play_circle"];

export default function AllSubscriptions() {
  const { preferences } = useAppPreferences();
  const [subs, setSubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const displayCurrency = preferences.currency || "usd";
  const formatMoney = (value) => formatDisplayCurrencyFromUSD(value, displayCurrency);

  useEffect(() => {
    subsAPI
      .getAll()
      .then((r) => {
        setSubs(r.data || []);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || "Failed to load subscriptions");
        setLoading(false);
      });
  }, []);

  const activeSubs = subs.filter((s) => normalizeStatus(s.status) === "active");
  const cancelledSubs = subs.filter((s) => normalizeStatus(s.status) === "cancelled");
  const totalMonthly = activeSubs.reduce((sum, s) => sum + Number(s.plan?.price || 0), 0);

  const fmt = (d) =>
    new Date(d).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

  const handleCancel = async (id) => {
    if (!confirm("Cancel this subscription?")) return;
    try {
      await subsAPI.cancel(id);
      setSubs((prev) => prev.map((s) => (s.id === id ? { ...s, status: "cancelled" } : s)));
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <main className="relative ml-64 px-10 pb-20 pt-28">
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute right-[-10%] top-[-10%] h-[50%] w-[50%] rounded-full bg-primary-container/10 blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-10%] h-[40%] w-[40%] rounded-full bg-secondary-container/10 blur-[120px]" />
      </div>

      <section className="relative z-10 p-2 lg:p-4">
        {error && (
          <div className="mb-6 rounded-xl border border-error/30 bg-error-container/20 p-4 text-sm text-error">
            {error}
          </div>
        )}

        <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <h1 className="mb-2 text-4xl font-bold tracking-tight text-white">
              Manage <span className="text-primary">Vault</span>
            </h1>
            <p className="font-medium text-white/60">
              {loading
                ? "Loading subscriptions..."
                : `You have ${activeSubs.length} active subscriptions tracking ${formatMoney(totalMonthly)} monthly.`}
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              href="/add"
              className="flex items-center gap-2 rounded-full bg-primary-container px-6 py-3 text-sm font-semibold tracking-wide text-on-primary-container transition-all hover:scale-105 active:scale-95"
            >
              <span className="material-symbols-outlined text-sm">add</span> Add New
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {loading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="glass-card min-h-[220px] animate-pulse rounded-2xl p-6">
                <div className="flex items-start gap-4">
                  <div className="h-14 w-14 rounded-2xl bg-white/5" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-24 rounded bg-white/5" />
                    <div className="h-3 w-16 rounded bg-white/5" />
                  </div>
                </div>
              </div>
            ))
          ) : subs.length === 0 ? (
            <div className="col-span-full">
              <EmptyState
                title="No subscriptions yet"
                subtitle="Add your first subscription to start tracking renewals and spend."
                action={
                  <Link href="/add" className="font-semibold text-primary hover:underline">
                    Add your first subscription
                  </Link>
                }
              />
            </div>
          ) : (
            subs.map((sub, i) => {
              const isCancelled = normalizeStatus(sub.status) === "cancelled";
              return (
                <div
                  key={sub.id}
                  className={`glass-card relative flex min-h-[220px] flex-col justify-between overflow-hidden rounded-2xl p-6 transition-all duration-500 hover:translate-y-[-4px] ${isCancelled ? "border-error/20" : ""}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                      <div
                        className="flex h-14 w-14 items-center justify-center rounded-2xl p-3 shadow-lg"
                        style={{ backgroundColor: subColors[i % subColors.length] }}
                      >
                        <span
                          className="material-symbols-outlined text-3xl text-white"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                        >
                          {subIcons[i % subIcons.length]}
                        </span>
                      </div>
                      <div>
                        <h3 className={`text-xl font-bold ${isCancelled ? "text-white/50" : "text-white"}`}>
                          {sub.plan?.name || "Subscription"}
                        </h3>
                        <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-secondary">
                          {sub.plan?.billingPeriod || "Monthly"}
                        </span>
                      </div>
                    </div>
                    <div className={`text-right ${isCancelled ? "opacity-40" : ""}`}>
                      <p className="text-2xl font-extrabold text-white">{formatMoney(sub.plan?.price || 0)}</p>
                      <p className="text-[10px] font-medium uppercase tracking-widest text-white/40">
                        {sub.plan?.billingPeriod || "Monthly"}
                      </p>
                    </div>
                  </div>

                  <div className="mt-8 flex items-center justify-between">
                    <div className="flex flex-col">
                      <p className="mb-1 text-[10px] uppercase tracking-widest text-white/30">
                        {isCancelled ? "Status" : "Renewal"}
                      </p>
                      <p className={`text-xs font-bold ${isCancelled ? "text-error/80 uppercase" : "text-white/80"}`}>
                        {isCancelled ? formatStatusLabel(sub.status) : fmt(sub.endDate)}
                      </p>
                    </div>
                    {isCancelled ? (
                      <StatusBadge status={sub.status} />
                    ) : (
                      <button
                        onClick={() => handleCancel(sub.id)}
                        className="rounded-xl border border-outline-variant/20 bg-white/5 px-5 py-3 text-xs font-bold text-white transition-all hover:border-error/30 hover:bg-error/10 hover:text-error"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-4">
          <div className="glass-card flex flex-col items-center gap-10 rounded-2xl p-8 md:flex-row lg:col-span-3">
            <div className="relative flex-shrink-0">
              <svg className="h-32 w-32 -rotate-90 transform">
                <circle cx="64" cy="64" fill="none" r="56" stroke="rgba(255,255,255,0.05)" strokeWidth="12" />
                <circle
                  className="text-primary"
                  cx="64"
                  cy="64"
                  fill="none"
                  r="56"
                  stroke="currentColor"
                  strokeDasharray="351.85"
                  strokeDashoffset={351.85 - (351.85 * (subs.length ? (activeSubs.length / subs.length) * 100 : 0)) / 100}
                  strokeWidth="12"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-white">{subs.length ? Math.round((activeSubs.length / subs.length) * 100) : 0}%</span>
                <span className="text-[8px] uppercase tracking-widest text-white/40">Active</span>
              </div>
            </div>
            <div className="flex-1">
              <h4 className="mb-2 text-lg font-bold text-white">Subscription Health</h4>
              <p className="mb-4 text-sm leading-relaxed text-white/50">
                {activeSubs.length} active, {cancelledSubs.length} cancelled out of {subs.length} total subscriptions.
                Monthly spend: <span className="font-bold text-primary">{formatMoney(totalMonthly)}</span>
              </p>
              <div className="flex gap-4">
                <div className="rounded-lg border border-outline-variant/10 bg-surface-container-high px-4 py-2">
                  <p className="text-[9px] uppercase tracking-tighter text-white/30">Daily Avg</p>
                  <p className="text-sm font-bold text-white">{formatMoney(totalMonthly / 30)}</p>
                </div>
                <div className="rounded-lg border border-outline-variant/10 bg-surface-container-high px-4 py-2">
                  <p className="text-[9px] uppercase tracking-tighter text-white/30">Yearly Est.</p>
                  <p className="text-sm font-bold text-tertiary">{formatMoney(totalMonthly * 12)}</p>
                </div>
              </div>
            </div>
          </div>

          <Link
            href="/compare"
            className="flex flex-col justify-between rounded-2xl bg-primary-container p-8 text-on-primary-container shadow-xl shadow-primary-container/20"
          >
            <div>
              <span className="material-symbols-outlined mb-4 text-4xl">auto_awesome</span>
              <h4 className="text-lg font-extrabold leading-tight">Optimization Report Ready</h4>
            </div>
            <span className="mt-6 block w-full rounded-xl bg-white/20 py-3 text-center text-xs font-bold uppercase tracking-widest transition-all hover:bg-white/30">
              View Insights
            </span>
          </Link>
        </div>
      </section>
    </main>
  );
}
