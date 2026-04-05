"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { plans as plansAPI, subscriptions as subsAPI } from "@/lib/api";
import { EmptyState } from "@/components/dashboard-ui";
import { formatDisplayCurrencyFromUSD } from "@/lib/currency";
import { useAppPreferences } from "@/context/AppPreferencesContext";

function addBillingCycle(startDate, billingPeriod) {
  const next = new Date(startDate);
  const period = String(billingPeriod || "").toLowerCase();
  if (period.includes("year")) {
    next.setFullYear(next.getFullYear() + 1);
  } else {
    next.setMonth(next.getMonth() + 1);
  }
  return next.toISOString().slice(0, 10);
}

export default function AddSubscription() {
  const { preferences } = useAppPreferences();
  const router = useRouter();
  const [plans, setPlans] = useState([]);
  const [selectedPlanId, setSelectedPlanId] = useState("");
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const displayCurrency = preferences.currency || "usd";
  const formatMoney = (value) => formatDisplayCurrencyFromUSD(value, displayCurrency);

  useEffect(() => {
    plansAPI
      .getAll()
      .then((res) => {
        const items = res.data || [];
        setPlans(items);
        if (items[0]?.id) setSelectedPlanId(items[0].id);
      })
      .catch((err) => setError(err.message || "Failed to load plans"))
      .finally(() => setLoading(false));
  }, []);

  const selectedPlan = useMemo(() => plans.find((plan) => plan.id === selectedPlanId), [plans, selectedPlanId]);

  useEffect(() => {
    if (selectedPlan && startDate) {
      setEndDate(addBillingCycle(startDate, selectedPlan.billingPeriod));
    }
  }, [selectedPlan, startDate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const res = await subsAPI.create({ planId: selectedPlanId, startDate, endDate });
      router.push(`/subscriptions/${res.data.id}`);
    } catch (err) {
      setError(err.message || "Failed to create subscription");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="ml-64 min-h-screen pt-24">
      <div className="mx-auto max-w-5xl px-8 py-12">
        <div className="mb-10">
          <h1 className="mb-2 text-4xl font-extrabold tracking-tight text-white">Add Subscription</h1>
          <p className="text-white/60">Create a subscription from your live plan catalog.</p>
        </div>

        <div className="glass-panel rounded-3xl border border-white/5 p-8">
          {error && <div className="mb-6 rounded-xl border border-error/30 bg-error-container/20 p-4 text-sm text-error">{error}</div>}

          {loading ? (
            <EmptyState title="Loading plans" subtitle="Fetching available plans for subscription creation." />
          ) : plans.length === 0 ? (
            <EmptyState title="No plans found" subtitle="Create at least one plan before adding a subscription." />
          ) : (
            <form onSubmit={handleSubmit} className="space-y-8">
              <section>
                <h2 className="mb-4 text-lg font-bold text-white">Choose a Plan</h2>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  {plans.map((plan) => {
                    const active = plan.id === selectedPlanId;
                    return (
                      <button
                        key={plan.id}
                        type="button"
                        onClick={() => setSelectedPlanId(plan.id)}
                        className={`rounded-2xl border p-6 text-left transition-all ${
                          active ? "border-primary bg-primary/10" : "border-white/10 bg-white/5 hover:bg-white/10"
                        }`}
                      >
                        <p className="text-xs uppercase tracking-widest text-white/40">{plan.billingPeriod || "Monthly"}</p>
                        <h3 className="mt-2 text-xl font-bold text-white">{plan.name}</h3>
                        <p className="mt-4 text-2xl font-extrabold text-primary">{formatMoney(plan.price)}</p>
                      </button>
                    );
                  })}
                </div>
              </section>

              <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-widest text-white/40">Start Date</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-surface-container-lowest px-4 py-3 text-white"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-widest text-white/40">End Date</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-surface-container-lowest px-4 py-3 text-white"
                    required
                  />
                </div>
              </section>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <p className="text-sm text-white/50">Summary</p>
                <div className="mt-2 flex flex-col gap-2 text-sm text-white md:flex-row md:items-center md:justify-between">
                  <span>{selectedPlan?.name || "No plan selected"}</span>
                  <span>
                    {formatMoney(selectedPlan?.price || 0)} / {selectedPlan?.billingPeriod || "month"}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={saving || !selectedPlanId}
                className="w-full rounded-2xl bg-primary-container py-4 font-bold text-on-primary-container disabled:opacity-50"
              >
                {saving ? "Creating..." : "Create Subscription"}
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
