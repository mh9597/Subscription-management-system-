"use client";

import { useEffect, useMemo, useState } from "react";
import { invoices as invoicesAPI } from "@/lib/api";
import { formatStatusLabel, statusClass } from "@/lib/status";
import { formatDisplayCurrencyFromUSD } from "@/lib/currency";
import { useAppPreferences } from "@/context/AppPreferencesContext";

export default function Billing() {
  const { preferences } = useAppPreferences();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloadingId, setDownloadingId] = useState("");

  const displayCurrency = preferences.currency || "usd";
  const secondaryCurrency = displayCurrency === "usd" ? "inr" : "usd";
  const formatMoney = (value) => formatDisplayCurrencyFromUSD(value, displayCurrency);
  const formatSecondaryMoney = (value) =>
    formatDisplayCurrencyFromUSD(value, secondaryCurrency);

  useEffect(() => {
    invoicesAPI
      .getAll()
      .then((res) => setInvoices(res.data || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const totalSpent = useMemo(
    () => invoices.reduce((sum, invoice) => sum + Number(invoice.totalAmount || 0), 0),
    [invoices]
  );
  const nextPending = useMemo(
    () => invoices.find((invoice) => String(invoice.status).toLowerCase() !== "paid"),
    [invoices]
  );

  const fmt = (value) =>
    new Date(value).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

  const handleDownload = async (invoiceId) => {
    setDownloadingId(invoiceId);
    setError("");
    try {
      const response = await invoicesAPI.downloadById(invoiceId, "pdf");
      const contentType = response.headers.get("content-type") || "application/json";
      const disposition = response.headers.get("content-disposition") || "";
      const filenameMatch = disposition.match(/filename=\"?([^\";]+)\"?/i);
      const filename =
        filenameMatch?.[1] ||
        `invoice-${invoiceId}.${
          contentType.includes("csv")
            ? "csv"
            : contentType.includes("pdf")
            ? "pdf"
            : "txt"
        }`;
      const blob = await response.blob();

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message || "Unable to download invoice.");
    } finally {
      setDownloadingId("");
    }
  };

  return (
    <main className="ml-64 min-h-screen pt-28">
      <div className="mx-auto max-w-7xl space-y-10 p-8">
        <section className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="glass-card rounded-3xl p-8 md:col-span-2">
            <p className="font-medium text-on-surface-variant">Total Invoice Value</p>
            <h2 className="mt-2 font-headline text-4xl font-extrabold tracking-tight text-white">
              {loading ? "..." : formatMoney(totalSpent)}
            </h2>
            <p className="mt-1 text-sm font-semibold text-primary">
              {loading ? "" : formatSecondaryMoney(totalSpent)}
            </p>
            <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-primary">
              <span className="material-symbols-outlined text-sm">receipt_long</span>
              <span>{loading ? "Loading invoices" : `${invoices.length} invoice(s) available`}</span>
            </div>
          </div>
          <div className="glass-card rounded-3xl border border-primary/5 p-8">
            <p className="font-medium text-on-surface-variant">Next Pending</p>
            <h3 className="mt-2 font-headline text-2xl font-bold text-white">
              {nextPending ? fmt(nextPending.createdAt) : "No pending invoice"}
            </h3>
            <p className="mt-1 text-sm font-medium text-secondary-dim">
              {nextPending
                ? `${nextPending.subscription?.plan?.name || "Subscription"} • ${formatMoney(nextPending.totalAmount)}`
                : "Everything is paid"}
            </p>
          </div>
        </section>

        <section className="glass-card overflow-hidden rounded-[2rem]">
          <div className="border-b border-outline-variant/10 px-8 py-6">
            <h2 className="text-lg font-bold text-white">Invoices</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-surface-container-high/40 text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant">
                  <th className="px-8 py-6">Date</th>
                  <th className="px-8 py-6">Service</th>
                  <th className="px-8 py-6">Method</th>
                  <th className="px-8 py-6">Amount</th>
                  <th className="px-8 py-6">Status</th>
                  <th className="px-8 py-6 text-right">Invoice</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/10">
                {error ? (
                  <tr>
                    <td colSpan={6} className="px-8 py-10 text-sm text-error">
                      {error}
                    </td>
                  </tr>
                ) : loading ? (
                  <tr>
                    <td colSpan={6} className="px-8 py-10 text-sm text-white/40">
                      Loading billing data...
                    </td>
                  </tr>
                ) : invoices.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-8 py-10 text-sm text-white/40">
                      No invoices found.
                    </td>
                  </tr>
                ) : (
                  invoices.map((invoice) => (
                    <tr key={invoice.id} className="hover:bg-white/5">
                      <td className="px-8 py-6 text-sm text-neutral-300">{fmt(invoice.createdAt)}</td>
                      <td className="px-8 py-6 font-bold text-white">
                        {invoice.subscription?.plan?.name || "Subscription"}
                      </td>
                      <td className="px-8 py-6 text-sm text-on-surface-variant">
                        {invoice.payments?.[0]?.method || "Not recorded"}
                      </td>
                      <td className="px-8 py-6">
                        <p className="font-bold text-white">{formatMoney(invoice.totalAmount)}</p>
                        <p className="text-xs text-primary">{formatSecondaryMoney(invoice.totalAmount)}</p>
                      </td>
                      <td className="px-8 py-6">
                        <span
                          className={`inline-flex items-center rounded-full border px-3 py-1 text-[10px] font-black uppercase tracking-wider ${statusClass(
                            invoice.status
                          )}`}
                        >
                          {formatStatusLabel(invoice.status)}
                        </span>
                      </td>
                      <td className="px-8 py-6 text-right">
                        <button
                          type="button"
                          onClick={() => handleDownload(invoice.id)}
                          disabled={downloadingId === invoice.id}
                          className="rounded-xl border border-primary/40 bg-primary/10 px-4 py-2 text-xs font-bold uppercase tracking-wide text-primary transition hover:bg-primary/20 disabled:opacity-60"
                        >
                          {downloadingId === invoice.id ? "Downloading..." : "Download"}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}

