"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { dashboard as dashboardAPI, paymentMethods as paymentMethodsAPI, subscriptions as subsAPI } from "@/lib/api";
import { getCardBrandLabel, normalizeCardBrand } from "@/lib/card";
import { formatDisplayCurrencyFromUSD } from "@/lib/currency";
import { useAppPreferences } from "@/context/AppPreferencesContext";

export default function DashboardOverview() {
  const { preferences } = useAppPreferences();
  const [stats, setStats] = useState(null);
  const [subs, setSubs] = useState([]);
  const [savedMethods, setSavedMethods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchData() {
      try {
        const [dashRes, subsRes, methodsRes] = await Promise.all([
          dashboardAPI.getStats(),
          subsAPI.getAll(),
          paymentMethodsAPI.getAll(),
        ]);
        setStats(dashRes.data);
        setSubs(subsRes.data || []);
        setSavedMethods(methodsRes.data || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const activeSubs = subs.filter((s) => String(s.status).toLowerCase() === "active");
  const totalMonthly = activeSubs.reduce((sum, s) => sum + Number(s.plan?.price || 0), 0);

  const nextRenewal = useMemo(() => {
    if (!activeSubs.length) return null;
    return [...activeSubs]
      .filter((s) => s.endDate)
      .sort((a, b) => new Date(a.endDate) - new Date(b.endDate))[0] || null;
  }, [activeSubs]);

  const recentPayment = stats?.recentPayments?.[0];
  const defaultCard = useMemo(() => {
    const cards = savedMethods.filter((method) => method.type === "card");
    if (!cards.length) return null;
    return cards.find((method) => method.isDefault) || cards[0];
  }, [savedMethods]);

  const cardLast4 = defaultCard?.cardLast4 || "9024";
  const cardBrandLabel = getCardBrandLabel(normalizeCardBrand(defaultCard?.provider || defaultCard?.label));
  const displayCurrency = preferences.currency || "usd";
  const formatMoney = (value) => formatDisplayCurrencyFromUSD(value, displayCurrency);

  const fmt = (d) => new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const fmtDue = (d) => new Date(d).toLocaleDateString("en-US", { day: "2-digit", month: "short", year: "numeric" });

  const serviceMeta = (name = "") => {
    const n = String(name).toLowerCase();
    if (n.includes("netflix")) return { logo: "https://cdn.simpleicons.org/netflix/E50914", fallback: "movie" };
    if (n.includes("spotify")) return { logo: "https://cdn.simpleicons.org/spotify/1DB954", fallback: "music_note" };
    if (n.includes("prime")) return { logo: "https://cdn.simpleicons.org/amazonprime/00A8E1", fallback: "live_tv" };
    if (n.includes("disney")) return { logo: "https://cdn.simpleicons.org/disney+/113CCF", fallback: "theaters" };
    if (n.includes("gamepass") || n.includes("xbox")) return { logo: "https://cdn.simpleicons.org/xbox/107C10", fallback: "sports_esports" };
    if (n.includes("playstation")) return { logo: "https://cdn.simpleicons.org/playstation/003791", fallback: "stadia_controller" };
    if (n.includes("chatgpt")) return { logo: "https://cdn.simpleicons.org/openai/10A37F", fallback: "smart_toy" };
    if (n.includes("claude")) return { logo: "https://cdn.simpleicons.org/anthropic/D97706", fallback: "smart_toy" };
    if (n.includes("gemini")) return { logo: "https://cdn.simpleicons.org/googlegemini/4285F4", fallback: "auto_awesome" };
    return { logo: "", fallback: "subscriptions" };
  };

  const subIcons = ["subscriptions", "music_note", "movie", "cloud", "star", "code", "shopping_bag", "sports_esports"];
  const subColors = ["#ff5722", "#1DB954", "#E50914", "#0071e3", "#1DA1F2", "#333", "#FF9900", "#7B68EE"];

  return (
    <main className="ml-64 max-w-7xl px-10 pb-20 pt-28">
      {nextRenewal && (
        <div className="mb-8 flex animate-pulse-slow flex-col items-center justify-between gap-4 rounded-2xl border border-primary/40 bg-error-container/10 p-4 shadow-[0_0_20px_rgba(255,87,34,0.1)] sm:flex-row">
          <div className="flex items-center gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/20 text-primary">
              <span className="material-symbols-outlined">warning</span>
            </div>
            <div>
              <p className="text-sm font-semibold text-white sm:text-base">Action Required</p>
              <p className="text-xs italic text-white/60 sm:text-sm">
                Upcoming renewal: {nextRenewal.plan?.name || "Subscription"} on {fmt(nextRenewal.endDate)}
              </p>
            </div>
          </div>
          <Link
            href="/payment"
            className="whitespace-nowrap rounded-full bg-primary-container px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-on-primary-container shadow-lg shadow-primary/20 transition-all hover:opacity-90 active:scale-95"
          >
            Review Billing
          </Link>
        </div>
      )}

      <section className="mb-12 flex flex-col items-end justify-between gap-8 md:flex-row">
        <div>
          <p className="label-md mb-2 uppercase tracking-widest text-primary">Operational Overview</p>
          <h1 className="mb-4 text-4xl font-extrabold tracking-tighter text-white md:text-5xl">Command Center</h1>
        </div>
        <div className="flex gap-12">
          <div className="text-right">
            <p className="label-md mb-1 text-[0.65rem] uppercase tracking-[0.2em] text-white/30">Monthly Burn</p>
            <p className="text-3xl font-bold text-white">{loading ? "-" : formatMoney(totalMonthly)}</p>
          </div>
          <div className="border-l border-white/10 pl-12 text-right">
            <p className="label-md mb-1 text-[0.65rem] uppercase tracking-[0.2em] text-white/30">Active Assets</p>
            <p className="text-3xl font-bold text-primary">{loading ? "-" : activeSubs.length}</p>
          </div>
        </div>
      </section>

      {error && <div className="mb-8 rounded-xl border border-error/30 bg-error-container/20 p-4 text-sm text-error">{error}</div>}

      <div className="grid grid-cols-12 gap-6">
        <div className="glass-card group relative col-span-12 overflow-hidden rounded-3xl p-8 md:col-span-7 lg:col-span-8">
          <div className="absolute -mr-20 -mt-20 h-64 w-64 rounded-full bg-primary-container/10 blur-[80px]" />
          <div className="relative z-10">
            {activeSubs.length > 0 ? (
              <>
                <div className="mb-12 flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10">
                      <span className="material-symbols-outlined text-2xl text-primary">{subIcons[0]}</span>
                    </div>
                    <div>
                      <h3 className="headline-sm font-medium text-white">{activeSubs[0].plan?.name || "Subscription"}</h3>
                      <p className="text-sm text-white/40">Subscription #{activeSubs[0].subscriptionNumber?.slice(0, 8)}</p>
                    </div>
                  </div>
                  <span className="rounded-full border border-primary/20 bg-primary/10 px-4 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
                    {activeSubs[0].status}
                  </span>
                </div>
                <div className="mt-auto grid grid-cols-2 gap-8">
                  <div>
                    <p className="label-md mb-1 text-[0.65rem] uppercase tracking-widest text-white/30">Renewal Date</p>
                    <p className="text-2xl font-bold text-white">{fmt(activeSubs[0].endDate)}</p>
                  </div>
                  <div className="text-right">
                    <p className="label-md mb-1 text-[0.65rem] uppercase tracking-widest text-white/30">Cost</p>
                    <p className="text-glow text-4xl font-extrabold text-primary">{formatMoney(activeSubs[0].plan?.price || 0)}</p>
                  </div>
                </div>
              </>
            ) : (
              <div className="py-12 text-center">
                <span className="material-symbols-outlined mb-4 text-4xl text-white/20">inbox</span>
                <p className="text-white/40">No active subscriptions yet</p>
                <Link href="/add" className="mt-2 inline-block text-sm font-semibold text-primary hover:underline">Add your first -&gt;</Link>
              </div>
            )}
            <div className="mt-10 flex gap-4">
              <Link href="/billing" className="rounded-xl border border-white/5 bg-white/10 px-8 py-3 font-bold text-white transition-all hover:bg-white/20">
                Manage Billing
              </Link>
              <Link href="/analytics" className="px-4 py-3 font-bold text-primary hover:underline">
                View Analytics
              </Link>
            </div>
          </div>
        </div>

        <div className="col-span-12 flex h-[340px] flex-col justify-between rounded-3xl border border-outline-variant/15 bg-gradient-to-br from-[#1c1b1b] to-surface p-8 shadow-2xl md:col-span-5 lg:col-span-4">
          <div className="flex items-start justify-between">
            <div className="flex h-8 w-12 items-center justify-center rounded-md bg-white/10">
              <div className="h-6 w-6 rounded-full bg-secondary/20 blur-sm" />
            </div>
            <p className="text-[0.65rem] font-bold uppercase tracking-widest text-white/40">Default Pay</p>
          </div>
          <div>
            <p className="mb-4 text-xs tracking-[0.2em] text-white/30">CARD NUMBER</p>
            <p className="text-xl font-bold tracking-[0.15em] text-white">**** **** **** {cardLast4}</p>
          </div>
          <div className="flex items-end justify-between">
            <div>
              <p className="mb-1 text-[0.6rem] tracking-[0.2em] text-white/30">LAST PAYMENT</p>
              <p className="text-sm font-semibold text-white">
                {recentPayment ? `${formatMoney(recentPayment.amount)} on ${fmt(recentPayment.paymentDate || recentPayment.createdAt)}` : "No payments yet"}
              </p>
            </div>
            <div className="text-right text-white font-bold italic tracking-widest">{cardBrandLabel}</div>
          </div>
        </div>

        <div className="glass-card col-span-12 rounded-3xl p-8 md:col-span-7">
          <div className="mb-8 flex items-center justify-between">
            <h3 className="headline-sm font-medium text-white">Subscriptions</h3>
            <Link href="/subscriptions" className="text-xs font-bold uppercase tracking-widest text-primary hover:opacity-80">View All</Link>
          </div>
          <div className="max-h-[340px] space-y-3 overflow-y-auto pr-2">
            {loading ? (
              <div className="py-8 text-center text-white/30">Loading...</div>
            ) : activeSubs.length === 0 ? (
              <div className="py-8 text-center text-white/30">No active subscriptions</div>
            ) : (
              activeSubs.slice(0, 12).map((sub) => {
                const meta = serviceMeta(sub.plan?.name);
                return (
                <Link key={sub.id} href={`/subscriptions/${sub.id}`} className="group flex items-center justify-between rounded-2xl border border-white/10 bg-gradient-to-r from-white/[0.07] to-white/[0.02] p-4 transition-all hover:scale-[1.01] hover:border-primary/40">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 shadow-lg">
                      {meta.logo ? (
                        <img
                          src={meta.logo}
                          alt={`${sub.plan?.name || "Subscription"} icon`}
                          className="h-7 w-7 object-contain"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                            const fallback = e.currentTarget.nextSibling;
                            if (fallback) fallback.style.display = "inline-flex";
                          }}
                        />
                      ) : null}
                      <span
                        className="material-symbols-outlined text-white/90"
                        style={{ display: meta.logo ? "none" : "inline-flex" }}
                      >
                        {meta.fallback}
                      </span>
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">{sub.plan?.name || "Unknown Plan"}</h4>
                      <p className="text-[0.72rem] text-white/45">Next Due: {fmtDue(sub.endDate)}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-extrabold text-white">{formatMoney(sub.plan?.price || 0)}</p>
                    <p className="text-[0.62rem] uppercase tracking-widest text-white/35">{sub.plan?.billingPeriod || "Monthly"}</p>
                  </div>
                </Link>
              )})
            )}
          </div>
        </div>

        <div className="glass-card col-span-12 rounded-3xl p-8 md:col-span-5">
          <div className="mb-8 flex items-center justify-between">
            <h3 className="headline-sm font-medium text-white">Payment Calendar</h3>
          </div>
          <div className="mt-4 space-y-4">
            {activeSubs.slice(0, 4).map((sub, i) => (
              <div key={sub.id} className="flex items-center justify-between rounded-xl p-3 transition-all hover:bg-white/5">
                <div className="flex items-center gap-3">
                  <div className="h-2 w-2 rounded-full" style={{ backgroundColor: subColors[i % subColors.length] }} />
                  <p className="text-xs text-white/60">{sub.plan?.name || "Sub"} - {fmt(sub.endDate)}</p>
                </div>
                <p className="text-xs font-bold text-white">{formatMoney(sub.plan?.price || 0)}</p>
              </div>
            ))}
            {activeSubs.length === 0 && !loading && <p className="py-4 text-center text-sm text-white/30">No upcoming payments</p>}
          </div>
        </div>

        <div className="glass-card col-span-12 mb-10 rounded-3xl p-8">
          <div className="mb-10 flex items-center justify-between">
            <h3 className="headline-sm font-medium text-white">Recent Payments</h3>
            <Link href="/billing" className="rounded-full bg-surface-container-lowest px-4 py-2 text-xs text-white/60 transition-all hover:text-white">View All</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="label-md pb-4 text-[0.65rem] uppercase tracking-widest text-white/20">Service</th>
                  <th className="label-md pb-4 text-[0.65rem] uppercase tracking-widest text-white/20">Date</th>
                  <th className="label-md pb-4 text-[0.65rem] uppercase tracking-widest text-white/20">Method</th>
                  <th className="label-md pb-4 text-right text-[0.65rem] uppercase tracking-widest text-white/20">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {stats?.recentPayments?.length > 0 ? (
                  stats.recentPayments.map((p, i) => (
                    <tr key={p.id || i} className="group hover:bg-white/[0.02]">
                      <td className="py-5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/5">
                            <span className="material-symbols-outlined text-sm text-primary">receipt</span>
                          </div>
                          <span className="text-sm font-medium text-white">{p.invoice?.subscription?.plan?.name || "Payment"}</span>
                        </div>
                      </td>
                      <td className="py-5 text-sm text-white/50">{fmt(p.paymentDate || p.createdAt)}</td>
                      <td className="py-5 text-sm capitalize text-white/50">{p.method}</td>
                      <td className="py-5 text-right text-sm font-bold text-white">{formatMoney(p.amount)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-white/30">
                      {loading ? "Loading..." : "No recent payments"}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="fixed bottom-10 right-10 z-50">
        <Link href="/add" className="flex items-center gap-3 rounded-full bg-primary-container px-6 py-4 font-bold text-on-primary-container shadow-[0_20px_40px_rgba(255,87,34,0.3)] transition-all hover:scale-105 active:scale-95">
          <span className="material-symbols-outlined">add</span>
          Add New Sub
        </Link>
      </div>
    </main>
  );
}
