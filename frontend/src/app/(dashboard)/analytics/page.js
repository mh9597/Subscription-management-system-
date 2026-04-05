"use client";

import { useEffect, useMemo, useState } from "react";
import { dashboard as dashboardAPI, subscriptions as subscriptionsAPI } from "@/lib/api";
import {
  INR_EXCHANGE_RATE,
  formatDisplayCurrencyFromUSD,
  getCurrencyLabel,
} from "@/lib/currency";
import { useAppPreferences } from "@/context/AppPreferencesContext";

const LIVE_SAMPLE_LIMIT = 24;
const LIVE_REFRESH_MS = 10000;

function getMonthlySeries(stats) {
  const source = stats?.recentRevenue || [];
  const bucket = new Map(
    Array.from({ length: 6 }, (_, index) => {
      const date = new Date();
      date.setMonth(date.getMonth() - (5 - index), 1);
      date.setHours(0, 0, 0, 0);
      const key = `${date.getFullYear()}-${date.getMonth()}`;
      const label = date.toLocaleDateString("en-US", { month: "short" });
      return [key, { label, total: 0 }];
    })
  );

  source.forEach((item) => {
    const d = new Date(item.createdAt);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    if (!bucket.has(key)) return;
    const current = bucket.get(key);
    bucket.set(key, { ...current, total: Number(current.total || 0) + Number(item.amount || 0) });
  });

  return [...bucket.values()];
}

function getCurrentMonthRevenue(stats) {
  const source = stats?.recentRevenue || [];
  const now = new Date();
  const month = now.getMonth();
  const year = now.getFullYear();

  return source.reduce((sum, item) => {
    const createdAt = new Date(item.createdAt);
    if (createdAt.getMonth() !== month || createdAt.getFullYear() !== year) return sum;
    return sum + Number(item.amount || 0);
  }, 0);
}

function toSmoothCurve(points) {
  if (!points.length) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let path = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const current = points[i];
    const next = points[i + 1];
    const controlX = (current.x + next.x) / 2;
    path += ` C ${controlX} ${current.y}, ${controlX} ${next.y}, ${next.x} ${next.y}`;
  }
  return path;
}

export default function Analytics() {
  const { preferences } = useAppPreferences();
  const [stats, setStats] = useState(null);
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [liveSeries, setLiveSeries] = useState([]);

  const displayCurrency = preferences.currency || "usd";
  const secondaryCurrency = displayCurrency === "usd" ? "inr" : "usd";
  const formatMoney = (value) => formatDisplayCurrencyFromUSD(value, displayCurrency);
  const formatSecondaryMoney = (value) =>
    formatDisplayCurrencyFromUSD(value, secondaryCurrency);

  useEffect(() => {
    let cancelled = false;

    const appendLiveValue = (nextStats) => {
      const value = getCurrentMonthRevenue(nextStats);
      setLiveSeries((prev) => {
        const next = [...prev, { value, timestamp: Date.now() }];
        return next.slice(-LIVE_SAMPLE_LIMIT);
      });
    };

    async function load() {
      try {
        const [statsRes, subsRes] = await Promise.all([
          dashboardAPI.getStats(),
          subscriptionsAPI.getAll(),
        ]);
        if (cancelled) return;
        setStats(statsRes.data);
        setSubscriptions(subsRes.data || []);
        appendLiveValue(statsRes.data);
      } catch (err) {
        if (cancelled) return;
        setError(err.message || "Failed to load analytics");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    async function refreshLiveStats() {
      try {
        const statsRes = await dashboardAPI.getStats();
        if (cancelled) return;
        setStats(statsRes.data);
        appendLiveValue(statsRes.data);
      } catch {
        // Keep UI stable if background refresh fails.
      }
    }

    load();
    const liveTimer = setInterval(refreshLiveStats, LIVE_REFRESH_MS);

    return () => {
      cancelled = true;
      clearInterval(liveTimer);
    };
  }, []);

  const activeSubscriptions = useMemo(
    () => subscriptions.filter((s) => String(s.status).toLowerCase() === "active"),
    [subscriptions]
  );

  const yearlyBurn = useMemo(
    () => activeSubscriptions.reduce((sum, s) => sum + Number(s.plan?.price || 0), 0) * 12,
    [activeSubscriptions]
  );

  const pausedCount = useMemo(
    () => subscriptions.filter((s) => String(s.status).toLowerCase() === "paused").length,
    [subscriptions]
  );

  const categorySpend = useMemo(() => {
    const out = { OTT: 0, GamePass: 0, "AI Premium": 0, Other: 0 };
    activeSubscriptions.forEach((s) => {
      const name = String(s.plan?.name || "").toLowerCase();
      const amount = Number(s.plan?.price || 0);
      if (name.includes("ott") || name.includes("netflix") || name.includes("prime") || name.includes("spotify") || name.includes("disney")) {
        out.OTT += amount;
      } else if (name.includes("gamepass") || name.includes("xbox") || name.includes("playstation")) {
        out.GamePass += amount;
      } else if (name.includes("ai premium") || name.includes("chatgpt") || name.includes("claude") || name.includes("gemini")) {
        out["AI Premium"] += amount;
      } else {
        out.Other += amount;
      }
    });
    return out;
  }, [activeSubscriptions]);

  const monthlySeries = useMemo(() => getMonthlySeries(stats), [stats]);
  const hasRevenueData = useMemo(
    () => monthlySeries.some((month) => Number(month.total || 0) > 0),
    [monthlySeries]
  );
  const chartHeight = 220;
  const chartWidth = 700;
  const maxTotal = Math.max(...monthlySeries.map((m) => Number(m.total || 0)), 1);
  const minTotal = 0;

  const points = useMemo(() => {
    if (!monthlySeries.length) return [];
    return monthlySeries.map((m, index) => {
      const x = monthlySeries.length === 1 ? 0 : (index / (monthlySeries.length - 1)) * chartWidth;
      const normalized = (Number(m.total || 0) - minTotal) / (maxTotal - minTotal || 1);
      const y = chartHeight - normalized * chartHeight;
      return { x, y, ...m };
    });
  }, [chartHeight, chartWidth, maxTotal, minTotal, monthlySeries]);

  const linePath = useMemo(() => toSmoothCurve(points), [points]);
  const areaPath = useMemo(() => {
    if (!points.length) return "";
    const first = points[0];
    const last = points[points.length - 1];
    return `${linePath} L ${last.x} ${chartHeight} L ${first.x} ${chartHeight} Z`;
  }, [chartHeight, linePath, points]);

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => {
    const value = maxTotal * ratio;
    return {
      y: chartHeight - ratio * chartHeight,
      value,
    };
  });

  const liveChartWidth = 560;
  const liveChartHeight = 140;
  const liveCurrentValue = liveSeries.length
    ? liveSeries[liveSeries.length - 1].value
    : getCurrentMonthRevenue(stats);
  const livePreviousValue =
    liveSeries.length > 1 ? liveSeries[liveSeries.length - 2].value : null;
  const liveDelta = livePreviousValue == null ? 0 : liveCurrentValue - livePreviousValue;
  const liveDirection = liveDelta > 0 ? "up" : liveDelta < 0 ? "down" : "flat";

  const livePoints = useMemo(() => {
    if (!liveSeries.length) return [];
    const values = liveSeries.map((entry) => Number(entry.value || 0));
    const maxValue = Math.max(...values, 1);
    const minValue = Math.min(...values, 0);
    const range = maxValue - minValue || 1;

    return liveSeries.map((entry, index) => {
      const x = liveSeries.length === 1
        ? liveChartWidth / 2
        : (index / (liveSeries.length - 1)) * liveChartWidth;
      const normalized = (Number(entry.value || 0) - minValue) / range;
      const y = liveChartHeight - normalized * liveChartHeight;
      return { x, y };
    });
  }, [liveChartHeight, liveChartWidth, liveSeries]);

  const liveLinePath = useMemo(() => toSmoothCurve(livePoints), [livePoints]);
  const liveAreaPath = useMemo(() => {
    if (!livePoints.length) return "";
    const first = livePoints[0];
    const last = livePoints[livePoints.length - 1];
    return `${liveLinePath} L ${last.x} ${liveChartHeight} L ${first.x} ${liveChartHeight} Z`;
  }, [liveChartHeight, liveLinePath, livePoints]);
  const lastLiveTimestamp = liveSeries.length
    ? new Date(liveSeries[liveSeries.length - 1].timestamp)
    : null;

  return (
    <main className="ml-64 min-h-screen px-8 pb-12 pt-28">
      <header className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <h2 className="mb-2 text-[0.75rem] uppercase tracking-[0.2em] text-white/40">Portfolio Overview</h2>
          <h3 className="text-2xl font-medium tracking-tight text-white">Performance Analytics</h3>
          <p className="mt-2 text-xs text-white/40">
            Display currency: {getCurrencyLabel(displayCurrency)} (base conversion uses 1 USD =
            {" "}
            {INR_EXCHANGE_RATE} INR).
          </p>
        </div>
      </header>

      {error && (
        <div className="mb-8 rounded-xl border border-error/30 bg-error-container/20 p-4 text-sm text-error">
          {error}
        </div>
      )}

      <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="glass-panel rounded-2xl border border-white/5 p-8">
          <p className="mb-4 text-xs uppercase tracking-widest text-white/50">Total Subscriptions</p>
          <span className="text-5xl font-bold tracking-tighter text-white">
            {loading ? "..." : subscriptions.length}
          </span>
        </div>
        <div className="glass-panel rounded-2xl border border-white/5 p-8">
          <p className="mb-4 text-xs uppercase tracking-widest text-white/50">Subscriptions Paused</p>
          <span className="text-5xl font-bold tracking-tighter text-white">
            {loading ? "..." : pausedCount}
          </span>
        </div>
        <div className="glass-panel rounded-2xl border border-white/5 p-8">
          <p className="mb-4 text-xs uppercase tracking-widest text-white/50">Yearly Charges</p>
          <span className="block text-4xl font-bold tracking-tighter text-white">
            {loading ? "..." : formatMoney(yearlyBurn)}
          </span>
          <span className="mt-2 block text-sm font-semibold tracking-wide text-primary">
            {loading ? "" : formatSecondaryMoney(yearlyBurn)}
          </span>
        </div>
      </div>

      <div className="glass-panel mb-8 rounded-2xl border border-white/5 p-8">
        <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h4 className="text-xl font-medium text-white">Live Revenue Pulse</h4>
            <p className="text-sm text-white/40">
              Auto-refreshes every 10 seconds with current month revenue.
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs uppercase tracking-widest text-white/40">Current Value</p>
            <p className="text-3xl font-extrabold text-white">{formatMoney(liveCurrentValue)}</p>
            <p className="text-sm text-primary">{formatSecondaryMoney(liveCurrentValue)}</p>
            <p
              className={`mt-1 text-xs font-semibold uppercase tracking-widest ${
                liveDirection === "up"
                  ? "text-emerald-300"
                  : liveDirection === "down"
                    ? "text-red-300"
                    : "text-white/50"
              }`}
            >
              {livePreviousValue == null
                ? "Waiting for next sample"
                : `${liveDelta >= 0 ? "+" : ""}${formatMoney(liveDelta)} vs previous sample`}
            </p>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-white/5 bg-white/[0.02] p-4">
          <svg
            viewBox={`0 0 ${liveChartWidth} ${liveChartHeight}`}
            className="h-40 min-w-[560px] w-full"
            role="img"
            aria-label="Live revenue trend chart"
          >
            <defs>
              <linearGradient id="liveRevenueWave" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgba(16,163,127,0.32)" />
                <stop offset="100%" stopColor="rgba(16,163,127,0.04)" />
              </linearGradient>
            </defs>
            <line
              x1={0}
              x2={liveChartWidth}
              y1={liveChartHeight}
              y2={liveChartHeight}
              stroke="rgba(255,255,255,0.12)"
            />
            <path d={liveAreaPath} fill="url(#liveRevenueWave)" />
            <path d={liveLinePath} fill="none" stroke="#10a37f" strokeWidth="3" />
            {livePoints.map((point, index) => (
              <circle
                key={`live-point-${index}`}
                cx={point.x}
                cy={point.y}
                r={index === livePoints.length - 1 ? "5" : "3"}
                fill={index === livePoints.length - 1 ? "#34d399" : "#10a37f"}
              />
            ))}
          </svg>
        </div>

        <p className="mt-3 text-xs text-white/45">
          {lastLiveTimestamp
            ? `Last updated at ${lastLiveTimestamp.toLocaleTimeString("en-US")}`
            : "Waiting for first sample..."}
        </p>
      </div>

      <div className="glass-panel mb-8 rounded-2xl border border-white/5 p-8">
        <h4 className="text-xl font-medium text-white">Revenue trend (last 6 months)</h4>
        <p className="mb-6 text-sm text-white/40">Line graph with monthly totals and INR helper values</p>

        {loading ? (
          <p className="text-white/40">Loading chart data...</p>
        ) : monthlySeries.length === 0 || !hasRevenueData ? (
          <div className="rounded-xl border border-white/10 bg-white/5 p-5 text-sm text-white/60">
            No payment history for this account yet. Add a payment to generate the trend graph.
          </div>
        ) : (
          <div className="space-y-5">
            <div className="relative overflow-x-auto rounded-xl border border-white/5 bg-white/[0.02] p-4">
              <svg
                viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                className="h-64 min-w-[700px] w-full"
                role="img"
                aria-label="Monthly revenue chart"
              >
                <defs>
                  <linearGradient id="revenueWave" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="rgba(255,107,64,0.34)" />
                    <stop offset="100%" stopColor="rgba(255,107,64,0.05)" />
                  </linearGradient>
                </defs>
                {yTicks.map((tick) => (
                  <line
                    key={`grid-${tick.y}`}
                    x1={0}
                    x2={chartWidth}
                    y1={tick.y}
                    y2={tick.y}
                    stroke="rgba(255,255,255,0.12)"
                    strokeDasharray="4 4"
                  />
                ))}
                <path d={areaPath} fill="url(#revenueWave)" />
                <path d={linePath} fill="none" stroke="#ff6b40" strokeWidth="4" />
                {points.map((point) => (
                  <circle key={`${point.label}-${point.x}`} cx={point.x} cy={point.y} r="5" fill="#ff8a63" />
                ))}
              </svg>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {monthlySeries.map((month) => (
                <div key={month.label} className="rounded-xl border border-white/10 bg-white/5 p-3">
                  <p className="text-[10px] uppercase tracking-widest text-white/40">{month.label}</p>
                  <p className="text-sm font-bold text-white">{formatMoney(month.total)}</p>
                  <p className="text-xs text-primary">{formatSecondaryMoney(month.total)}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="glass-panel mb-8 rounded-2xl border border-white/5 p-8">
        <h4 className="text-xl font-medium text-white">Category Spend (Monthly)</h4>
        <p className="mb-5 text-sm text-white/40">OTT, GamePass and AI Premium distribution</p>
        <div className="space-y-4">
          {Object.entries(categorySpend).map(([label, total]) => {
            const max = Math.max(...Object.values(categorySpend), 1);
            const width = Math.max(6, (Number(total || 0) / max) * 100);
            return (
              <div key={label} className="rounded-xl border border-white/10 bg-white/5 p-3">
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-widest text-white/60">{label}</p>
                  <p className="text-sm font-bold text-white">{formatMoney(total)}</p>
                </div>
                <div className="h-2 rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${width}%` }} />
                </div>
                <p className="mt-1 text-xs text-primary">{formatSecondaryMoney(total)}</p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
        <div className="glass-panel rounded-2xl border border-white/5 p-8 md:col-span-8">
          <h4 className="mb-6 text-xl font-medium text-white">Recent Transactions</h4>
          <div className="space-y-3">
            {stats?.recentPayments?.length ? (
              stats.recentPayments.map((p) => (
                <div key={p.id} className="flex items-center justify-between rounded-xl p-4 hover:bg-white/5">
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {p.invoice?.subscription?.plan?.name || "Payment"}
                    </p>
                    <p className="text-xs text-white/40">
                      {new Date(p.paymentDate || p.createdAt).toLocaleDateString("en-US")}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-white">{formatMoney(p.amount)}</p>
                    <p className="text-xs text-primary">{formatSecondaryMoney(p.amount)}</p>
                    <p className="text-[10px] uppercase text-white/40">{p.method}</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-white/40">{loading ? "Loading..." : "No recent transactions."}</p>
            )}
          </div>
        </div>

        <div className="glass-panel rounded-2xl border border-white/5 p-8 md:col-span-4">
          <h4 className="mb-4 text-xl font-medium text-white">Live Insights</h4>
          <p className="text-sm leading-relaxed text-white/60">
            {loading
              ? "Calculating insights..."
              : `You currently have ${activeSubscriptions.length} active subscriptions with ${stats?.paidInvoices || 0} paid invoice(s).`}
          </p>
        </div>
      </div>
    </main>
  );
}
