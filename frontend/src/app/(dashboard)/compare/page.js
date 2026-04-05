"use client";

import { useEffect, useMemo, useState } from "react";
import { plans as plansAPI, subscriptions as subscriptionsAPI } from "@/lib/api";
import { formatDisplayCurrencyFromUSD } from "@/lib/currency";
import { useAppPreferences } from "@/context/AppPreferencesContext";

export default function Comparison() {
  const { preferences } = useAppPreferences();
  const [plans, setPlans] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const displayCurrency = preferences.currency || "usd";
  const formatMoney = (value) => formatDisplayCurrencyFromUSD(value, displayCurrency);

  useEffect(() => {
    async function load() {
      try {
        const [plansRes, subsRes] = await Promise.all([
          plansAPI.getAll(),
          subscriptionsAPI.getAll(),
        ]);
        setPlans(plansRes.data || []);
        setSubscriptions(subsRes.data || []);
      } catch (err) {
        setError(err.message || "Failed to load comparison data");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const activeSubs = useMemo(
    () => subscriptions.filter((s) => String(s.status).toLowerCase() === "active"),
    [subscriptions]
  );

  const mostExpensiveActive = useMemo(() => {
    if (!activeSubs.length) return null;
    return [...activeSubs].sort((a, b) => Number(b.plan?.price || 0) - Number(a.plan?.price || 0))[0];
  }, [activeSubs]);

  const recommendedPlan = useMemo(() => {
    if (!mostExpensiveActive) return null;
    const currentPrice = Number(mostExpensiveActive.plan?.price || 0);
    const sameCycle = plans.filter(
      (p) =>
        String(p.billingPeriod || "").toLowerCase() ===
        String(mostExpensiveActive.plan?.billingPeriod || "").toLowerCase()
    );
    const cheaper = sameCycle
      .filter((p) => Number(p.price || 0) < currentPrice)
      .sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
    return cheaper[0] || null;
  }, [mostExpensiveActive, plans]);

  const monthlyBurn = useMemo(
    () => activeSubs.reduce((sum, s) => sum + Number(s.plan?.price || 0), 0),
    [activeSubs]
  );

  const monthlySaving = useMemo(() => {
    if (!mostExpensiveActive || !recommendedPlan) return 0;
    return Math.max(0, Number(mostExpensiveActive.plan?.price || 0) - Number(recommendedPlan.price || 0));
  }, [mostExpensiveActive, recommendedPlan]);

  return (
    <main className="ml-64 min-h-screen p-8 pt-24">
      <div className="mt-8 space-y-10">
        {error && (
          <div className="rounded-xl border border-error/30 bg-error-container/20 p-4 text-sm text-error">
            {error}
          </div>
        )}

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="glass-panel group relative flex flex-col justify-between overflow-hidden rounded-[2rem] border border-outline-variant/10 p-10 lg:col-span-2">
            <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-primary/10 blur-[100px] transition-all duration-700 group-hover:bg-primary/20" />
            <div>
              <span className="rounded-full bg-primary/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-primary">
                Optimized Forecast
              </span>
              <h2 className="mt-4 font-headline text-5xl font-black tracking-tight">Potential Savings</h2>
              <p className="mt-3 max-w-md text-lg leading-relaxed text-on-surface-variant">
                {loading
                  ? "Analyzing your subscriptions..."
                  : recommendedPlan
                  ? `Switching one expensive plan can save around ${formatMoney(monthlySaving)} monthly.`
                  : "No cheaper equivalent plan found yet. Add more plans to unlock suggestions."}
              </p>
            </div>
            <div className="mt-12 flex items-baseline gap-2">
              <span className="text-7xl font-black text-primary">
                {loading ? "..." : formatMoney(monthlySaving * 12)}
              </span>
              <span className="text-xl text-on-surface-variant">/ year</span>
            </div>
          </div>

          <div className="relative flex flex-col justify-between overflow-hidden rounded-[2rem] border border-outline-variant/10 bg-gradient-to-br from-surface-container-highest to-surface-container-low p-8">
            <p className="text-sm text-on-surface-variant">Current monthly burn</p>
            <p className="mt-2 text-4xl font-black text-white">{loading ? "..." : formatMoney(monthlyBurn)}</p>
            <p className="mt-4 text-sm text-on-surface-variant">
              Active subscriptions: {loading ? "..." : activeSubs.length}
            </p>
          </div>
        </section>

        <section className="space-y-6">
          <div className="px-4">
            <h3 className="font-headline text-2xl font-black">Smart Substitution</h3>
            <p className="text-on-surface-variant">Recommended switch based on current active pricing</p>
          </div>

          <div className="overflow-hidden rounded-[2.5rem] border border-outline-variant/10 bg-outline-variant/20">
            <div className="grid grid-cols-1 gap-px md:grid-cols-2">
              <div className="flex flex-col bg-surface-container-low p-10">
                <h4 className="text-xl font-bold">Current Plan</h4>
                {loading ? (
                  <p className="mt-4 text-on-surface-variant">Loading...</p>
                ) : mostExpensiveActive ? (
                  <div className="mt-6 space-y-4">
                    <p className="text-lg font-bold text-white">{mostExpensiveActive.plan?.name}</p>
                    <p className="text-sm text-on-surface-variant">
                      Billing: {mostExpensiveActive.plan?.billingPeriod || "N/A"}
                    </p>
                    <p className="text-3xl font-black text-primary">
                      {formatMoney(mostExpensiveActive.plan?.price || 0)}
                    </p>
                  </div>
                ) : (
                  <p className="mt-4 text-on-surface-variant">No active subscription found.</p>
                )}
              </div>

              <div className="relative flex flex-col bg-surface-container-high p-10">
                <h4 className="text-xl font-bold">Recommended Plan</h4>
                {loading ? (
                  <p className="mt-4 text-on-surface-variant">Loading...</p>
                ) : recommendedPlan ? (
                  <div className="mt-6 space-y-4">
                    <p className="text-lg font-bold text-white">{recommendedPlan.name}</p>
                    <p className="text-sm text-on-surface-variant">
                      Billing: {recommendedPlan.billingPeriod || "N/A"}
                    </p>
                    <p className="text-3xl font-black text-primary">
                      {formatMoney(recommendedPlan.price || 0)}
                    </p>
                    <p className="text-sm font-bold text-primary-dim">
                      Save {formatMoney(monthlySaving)} / month
                    </p>
                  </div>
                ) : (
                  <p className="mt-4 text-on-surface-variant">No better plan found with current catalog.</p>
                )}
              </div>
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <h3 className="px-4 font-headline text-2xl font-black">Live Optimization Insights</h3>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            <div className="glass-panel rounded-[2rem] border border-outline-variant/10 p-8">
              <h4 className="mb-2 text-lg font-bold">High Cost Alert</h4>
              <p className="text-sm leading-relaxed text-on-surface-variant">
                {loading
                  ? "Loading..."
                  : mostExpensiveActive
                  ? `${mostExpensiveActive.plan?.name} is currently your highest recurring plan.`
                  : "No active subscriptions to analyze."}
              </p>
            </div>
            <div className="glass-panel rounded-[2rem] border border-outline-variant/10 p-8">
              <h4 className="mb-2 text-lg font-bold">Catalog Coverage</h4>
              <p className="text-sm leading-relaxed text-on-surface-variant">
                {loading
                  ? "Loading..."
                  : `You have ${plans.length} plan option(s) available for optimization.`}
              </p>
            </div>
            <div className="glass-panel rounded-[2rem] border border-outline-variant/10 p-8">
              <h4 className="mb-2 text-lg font-bold">Projected Yearly Saving</h4>
              <p className="text-sm leading-relaxed text-on-surface-variant">
                {loading
                  ? "Loading..."
                  : `${formatMoney(monthlySaving * 12)} if recommended switch is applied.`}
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
