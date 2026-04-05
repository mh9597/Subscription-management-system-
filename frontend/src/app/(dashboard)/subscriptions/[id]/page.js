"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { subscriptions as subsAPI } from "@/lib/api";
import { formatStatusLabel, normalizeStatus } from "@/lib/status";
import { EmptyState, StatusBadge } from "@/components/dashboard-ui";
import { getRoleChipClass, getRoleLabel } from "@/lib/role";
import { formatDisplayCurrencyFromUSD } from "@/lib/currency";
import { useAppPreferences } from "@/context/AppPreferencesContext";

export default function SubscriptionDetails({ params }) {
  const { preferences } = useAppPreferences();
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelling, setCancelling] = useState(false);
  const displayCurrency = preferences.currency || "usd";
  const formatMoney = (value) => formatDisplayCurrencyFromUSD(value, displayCurrency);

  useEffect(() => {
    subsAPI
      .getById(params.id)
      .then((res) => setSubscription(res.data))
      .catch((err) => setError(err.message || "Failed to load subscription"))
      .finally(() => setLoading(false));
  }, [params.id]);

  const fmt = (value) =>
    new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  const handleCancel = async () => {
    if (!subscription || normalizeStatus(subscription.status) === "cancelled") return;
    setCancelling(true);
    setError("");
    try {
      const res = await subsAPI.cancel(subscription.id);
      setSubscription((prev) => ({ ...prev, ...res.data }));
    } catch (err) {
      setError(err.message || "Cancel request failed");
    } finally {
      setCancelling(false);
    }
  };

  return (
    <main className="ml-64 max-w-7xl px-6 pb-24 pt-24 lg:px-12">
      <Link href="/subscriptions" className="flex w-fit items-center gap-2 py-8 text-white/40 hover:text-white/70">
        <span className="material-symbols-outlined text-sm">arrow_back</span>
        <span className="text-[10px] font-bold uppercase tracking-widest">Back to Subscriptions</span>
      </Link>

      {error && <div className="mb-6 rounded-xl border border-error/30 bg-error-container/20 p-4 text-sm text-error">{error}</div>}

      {loading ? (
        <EmptyState title="Loading subscription" subtitle="Fetching details and invoice history." />
      ) : !subscription ? (
        <EmptyState title="Subscription not found" subtitle="This item may have been removed or is not accessible." />
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-8">
            <section className="glass-panel rounded-3xl border border-outline-variant/15 p-8">
              <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                <div>
                  <h1 className="text-3xl font-bold tracking-tight text-white">{subscription.plan?.name || "Subscription"}</h1>
                  <p className="mt-2 text-sm text-white/50">#{subscription.subscriptionNumber}</p>
                  <StatusBadge status={subscription.status} className="mt-3" />
                </div>
                <div className="text-right">
                  <p className="text-sm text-white/40">Current Price</p>
                  <p className="text-3xl font-extrabold text-primary">{formatMoney(subscription.plan?.price || 0)}</p>
                </div>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-6 border-t border-white/5 pt-8 md:grid-cols-3">
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-white/40">Billing Period</p>
                  <p className="mt-2 text-lg font-semibold text-white">{subscription.plan?.billingPeriod || "N/A"}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-white/40">Start Date</p>
                  <p className="mt-2 text-lg font-semibold text-white">{fmt(subscription.startDate)}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-white/40">Renewal Date</p>
                  <p className="mt-2 text-lg font-semibold text-white">{fmt(subscription.endDate)}</p>
                </div>
              </div>
            </section>

            <section className="glass-panel overflow-hidden rounded-3xl border border-outline-variant/15">
              <div className="border-b border-white/5 p-6">
                <h2 className="text-lg font-bold text-white">Invoice History</h2>
              </div>
              <div className="divide-y divide-white/5">
                {subscription.invoices?.length ? (
                  subscription.invoices.map((invoice) => (
                    <div key={invoice.id} className="flex items-center justify-between p-5">
                      <div>
                        <p className="text-sm font-semibold text-white">{fmt(invoice.createdAt)}</p>
                        <p className="text-[10px] uppercase tracking-wider text-white/40">{formatStatusLabel(invoice.status)}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-white">{formatMoney(invoice.totalAmount || 0)}</p>
                        <p className="text-[10px] uppercase tracking-wider text-primary">
                          {invoice.payments?.length ? `${invoice.payments.length} payment(s)` : "No payments"}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-6">
                    <EmptyState title="No invoices yet" subtitle="Invoice history will appear after billing cycles run." />
                  </div>
                )}
              </div>
            </section>
          </div>

          <aside className="space-y-6 lg:col-span-4">
            <div className="glass-panel rounded-3xl border border-outline-variant/15 p-6">
              <h2 className="mb-4 text-[10px] uppercase tracking-widest text-white/40">Subscriber</h2>
              <p className="text-lg font-bold text-white">{subscription.user?.name || "Unknown user"}</p>
              <p className="text-sm text-white/50">{subscription.user?.email || "No email"}</p>
              <span className={`mt-3 inline-flex rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest ${getRoleChipClass(getRoleLabel(subscription.user?.role))}`}>
                {getRoleLabel(subscription.user?.role)}
              </span>
            </div>

            <div className="glass-panel rounded-3xl border border-outline-variant/15 p-6">
              <h2 className="mb-4 text-[10px] uppercase tracking-widest text-white/40">Actions</h2>
              <button
                onClick={handleCancel}
                disabled={cancelling || normalizeStatus(subscription.status) === "cancelled"}
                className="w-full rounded-xl border border-error/30 px-4 py-3 text-sm font-bold text-error disabled:opacity-50"
              >
                {normalizeStatus(subscription.status) === "cancelled"
                  ? "Already Cancelled"
                  : cancelling
                  ? "Cancelling..."
                  : "Cancel Subscription"}
              </button>
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}
