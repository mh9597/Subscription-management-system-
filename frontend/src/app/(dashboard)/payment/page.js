"use client";

import { useEffect, useMemo, useState } from "react";
import {
  bankAccounts as bankAccountsAPI,
  discounts as discountsAPI,
  invoices as invoicesAPI,
  paymentMethods as paymentMethodsAPI,
  payments as paymentsAPI,
} from "@/lib/api";
import { formatStatusLabel, statusClass } from "@/lib/status";
import { formatDisplayCurrencyFromUSD } from "@/lib/currency";
import { detectCardBrand, getCardBrandLabel, normalizeCardBrand } from "@/lib/card";
import { useAppPreferences } from "@/context/AppPreferencesContext";

const EMPTY_BANK = { bankName: "", accountHolder: "", accountNumber: "", ifsc: "" };

export default function PaymentMethods() {
  const { preferences } = useAppPreferences();
  const [invoices, setInvoices] = useState([]);
  const [payments, setPayments] = useState([]);
  const [discountEligibility, setDiscountEligibility] = useState(null);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [activeModal, setActiveModal] = useState("");
  const [cardForm, setCardForm] = useState({ cardNumber: "", cardName: "", expiry: "", cvv: "" });
  const [qrRef, setQrRef] = useState("");
  const [bankForm, setBankForm] = useState(EMPTY_BANK);
  const [bankAccounts, setBankAccounts] = useState([]);
  const [savedMethods, setSavedMethods] = useState([]);
  const cardBrand = detectCardBrand(cardForm.cardNumber);
  const cardBrandLabel = getCardBrandLabel(cardBrand);
  const displayCurrency = preferences.currency || "usd";
  const secondaryCurrency = displayCurrency === "usd" ? "inr" : "usd";
  const formatMoney = (value) => formatDisplayCurrencyFromUSD(value, displayCurrency);
  const formatSecondaryMoney = (value) =>
    formatDisplayCurrencyFromUSD(value, secondaryCurrency);

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const [invoiceRes, paymentRes, eligibilityRes, bankRes, methodsRes] = await Promise.all([
        invoicesAPI.getAll(),
        paymentsAPI.getAll(),
        discountsAPI.getEligibility(),
        bankAccountsAPI.getAll(),
        paymentMethodsAPI.getAll(),
      ]);

      const invoiceData = invoiceRes.data || [];
      setInvoices(invoiceData);
      setPayments(paymentRes.data || []);
      setDiscountEligibility(eligibilityRes.data || null);
      setBankAccounts(bankRes.data || []);
      setSavedMethods(methodsRes.data || []);

      const pendingInvoice = invoiceData.find((inv) => String(inv.status).toLowerCase() !== "paid");
      if (pendingInvoice) {
        setSelectedInvoiceId(pendingInvoice.id);
        setAmount(String(Number(pendingInvoice.totalAmount || 0).toFixed(2)));
      } else {
        setSelectedInvoiceId("");
        setAmount("");
      }
    } catch (err) {
      setError(err.message || "Failed to load payment data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const pendingInvoices = useMemo(
    () => invoices.filter((inv) => String(inv.status).toLowerCase() !== "paid"),
    [invoices]
  );

  const totalPaid = useMemo(
    () => payments.reduce((sum, p) => sum + Number(p.amount || 0), 0),
    [payments]
  );

  const paymentStats = useMemo(() => {
    const count = payments.length;
    const avg = count ? totalPaid / count : 0;
    const lastPayment = payments[0];
    return { count, avg, lastPaymentDate: lastPayment?.paymentDate || lastPayment?.createdAt || null };
  }, [payments, totalPaid]);

  const submitPayment = async (method) => {
    if (!selectedInvoiceId) return;
    setSubmitting(true);
    setError("");
    setMessage("");

    try {
      await paymentsAPI.create({ invoiceId: selectedInvoiceId, amount: Number(amount), method });

      if (method === "card" && cardForm.cardNumber) {
        const expiryParts = String(cardForm.expiry || "").split("/");
        const expiryMonth = Number(expiryParts[0]) || null;
        const expiryYearSuffix = String(expiryParts[1] || "").slice(-2);
        const expiryYear = expiryYearSuffix ? Number(`20${expiryYearSuffix}`) : null;
        await paymentMethodsAPI.create({
          type: "card",
          label: `${cardBrandLabel} Card`,
          provider: cardBrand,
          accountName: cardForm.cardName,
          cardLast4: cardForm.cardNumber.slice(-4),
          expiryMonth,
          expiryYear,
          isDefault: savedMethods.length === 0,
        });
      }

      if (method === "upi" && qrRef) {
        await paymentMethodsAPI.create({
          type: "qr",
          label: "QR/UPI Method",
          provider: "UPI",
          upiId: qrRef,
          isDefault: savedMethods.length === 0,
        });
      }

      setMessage("Payment recorded successfully.");
      setActiveModal("");
      setCardForm({ cardNumber: "", cardName: "", expiry: "", cvv: "" });
      setQrRef("");
      await loadData();
    } catch (err) {
      setError(err.message || "Payment failed");
    } finally {
      setSubmitting(false);
    }
  };

  const addBankAccount = async (e) => {
    e.preventDefault();
    if (!bankForm.bankName || !bankForm.accountHolder || !bankForm.accountNumber || !bankForm.ifsc) return;

    try {
      await bankAccountsAPI.create({
        label: `${bankForm.bankName} Account`,
        bankName: bankForm.bankName,
        accountName: bankForm.accountHolder,
        accountNumber: bankForm.accountNumber,
        ifsc: bankForm.ifsc,
        isDefault: bankAccounts.length === 0,
      });
      setBankForm(EMPTY_BANK);
      const fresh = await bankAccountsAPI.getAll();
      setBankAccounts(fresh.data || []);
    } catch (err) {
      setError(err.message || "Failed to add bank account");
    }
  };

  const setDefaultBank = async (id) => {
    try {
      await bankAccountsAPI.update(id, { isDefault: true });
      const fresh = await bankAccountsAPI.getAll();
      setBankAccounts(fresh.data || []);
    } catch (err) {
      setError(err.message || "Failed to set default bank");
    }
  };

  return (
    <main className="ml-64 flex min-h-screen flex-col pt-28">
      <div className="flex-1 overflow-y-auto p-12">
        <div className="mx-auto max-w-6xl">
          <div className="mb-10">
            <p className="mb-2 text-[0.75rem] uppercase tracking-[0.2em] text-primary">Billing & Security</p>
            <h1 className="text-4xl font-headline font-bold tracking-tight text-on-surface">Payment Center</h1>
          </div>

          {error && <div className="mb-6 rounded-xl border border-error/30 bg-error-container/20 p-4 text-sm text-error">{error}</div>}
          {message && <div className="mb-6 rounded-xl border border-primary/30 bg-primary/10 p-4 text-sm text-primary">{message}</div>}

          <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="glass-card rounded-2xl border border-white/10 p-6">
              <p className="text-xs uppercase tracking-widest text-white/40">Pending Invoices</p>
              <p className="mt-2 text-3xl font-bold text-white">{loading ? "..." : pendingInvoices.length}</p>
            </div>
            <div className="glass-card rounded-2xl border border-white/10 p-6">
              <p className="text-xs uppercase tracking-widest text-white/40">Payments Recorded</p>
              <p className="mt-2 text-3xl font-bold text-white">{loading ? "..." : payments.length}</p>
            </div>
            <div className="glass-card rounded-2xl border border-white/10 p-6">
              <p className="text-xs uppercase tracking-widest text-white/40">Total Paid</p>
              <p className="mt-2 text-2xl font-bold text-primary">{loading ? "..." : formatMoney(totalPaid)}</p>
              <p className="text-xs text-primary/70">{loading ? "" : formatSecondaryMoney(totalPaid)}</p>
            </div>
          </div>

          <div className="mb-8 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-5">
            <p className="text-xs uppercase tracking-widest text-emerald-300">Discount Eligibility (Payment History)</p>
            <p className="mt-2 text-sm font-semibold text-emerald-200">
              {discountEligibility?.eligible
                ? `${discountEligibility.summary}`
                : "No payment-history discount yet."}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <section className="glass-card rounded-2xl border border-white/10 p-8">
              <h2 className="mb-6 text-xl font-bold text-white">Record Payment</h2>
              {!loading && pendingInvoices.length === 0 && <div className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-400">No pending invoices. All caught up.</div>}
              <div className="space-y-4">
                <div>
                  <label className="mb-2 block text-xs uppercase tracking-widest text-white/40">Invoice</label>
                  <select value={selectedInvoiceId} onChange={(e) => { const next = e.target.value; setSelectedInvoiceId(next); const inv = invoices.find((i) => i.id === next); setAmount(inv ? String(Number(inv.totalAmount || 0).toFixed(2)) : ""); }} className="w-full rounded-xl border border-white/10 bg-surface-container-lowest px-4 py-3 text-white" required>
                    <option value="">Select invoice</option>
                    {pendingInvoices.map((inv) => (
                    <option key={inv.id} value={inv.id}>
                        {inv.subscription?.plan?.name || "Subscription"} - {formatMoney(inv.totalAmount)} ({formatStatusLabel(inv.status)})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-xs uppercase tracking-widest text-white/40">Amount</label>
                  <input type="number" step="0.01" min="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full rounded-xl border border-white/10 bg-surface-container-lowest px-4 py-3 text-white" required />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button type="button" onClick={() => setActiveModal("card")} disabled={!selectedInvoiceId || submitting} className="rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 text-sm font-bold text-primary disabled:opacity-50">Pay by Card</button>
                  <button type="button" onClick={() => setActiveModal("qr")} disabled={!selectedInvoiceId || submitting} className="rounded-xl border border-sky-400/30 bg-sky-400/10 px-4 py-3 text-sm font-bold text-sky-300 disabled:opacity-50">Pay by QR</button>
                </div>
              </div>
            </section>

            <section className="glass-card rounded-2xl border border-white/10 p-8">
              <h2 className="mb-6 text-xl font-bold text-white">Recent Payments</h2>
              <div className="mb-4 rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-white/70">
                Average payment: {formatMoney(paymentStats.avg)}
                {paymentStats.lastPaymentDate ? ` | Last payment on ${new Date(paymentStats.lastPaymentDate).toLocaleDateString("en-US")}` : ""}
              </div>
              <div className="space-y-3">
                {loading ? <p className="text-sm text-white/40">Loading...</p> : payments.length === 0 ? <p className="text-sm text-white/40">No payments yet.</p> : payments.slice(0, 10).map((p) => (
                  <div key={p.id} className="flex items-center justify-between rounded-xl p-3 hover:bg-white/5">
                    <div>
                      <p className="text-sm font-semibold text-white">{p.invoice?.subscription?.plan?.name || "Subscription"}</p>
                      <p className="text-xs text-white/40">{new Date(p.paymentDate || p.createdAt).toLocaleDateString("en-US")} - {p.method}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-primary">{formatMoney(p.amount)}</p>
                      <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-black uppercase tracking-wider ${statusClass(p.invoice?.status)}`}>{formatStatusLabel(p.invoice?.status)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <section className="glass-card mt-8 rounded-2xl border border-white/10 p-8">
            <h2 className="mb-6 text-xl font-bold text-white">Bank Accounts</h2>
            <form onSubmit={addBankAccount} className="grid grid-cols-1 gap-4 md:grid-cols-4">
              <input type="text" placeholder="Bank name" value={bankForm.bankName} onChange={(e) => setBankForm((prev) => ({ ...prev, bankName: e.target.value }))} className="rounded-xl border border-white/10 bg-surface-container-lowest px-4 py-3 text-white" />
              <input type="text" placeholder="Account holder" value={bankForm.accountHolder} onChange={(e) => setBankForm((prev) => ({ ...prev, accountHolder: e.target.value }))} className="rounded-xl border border-white/10 bg-surface-container-lowest px-4 py-3 text-white" />
              <input type="text" placeholder="Account number" value={bankForm.accountNumber} onChange={(e) => setBankForm((prev) => ({ ...prev, accountNumber: e.target.value }))} className="rounded-xl border border-white/10 bg-surface-container-lowest px-4 py-3 text-white" />
              <input type="text" placeholder="IFSC" value={bankForm.ifsc} onChange={(e) => setBankForm((prev) => ({ ...prev, ifsc: e.target.value.toUpperCase() }))} className="rounded-xl border border-white/10 bg-surface-container-lowest px-4 py-3 text-white" />
              <button type="submit" className="md:col-span-4 w-full rounded-xl bg-primary-container py-3 font-bold text-on-primary-container">Add Bank Account</button>
            </form>

            <div className="mt-6 space-y-3">
              {bankAccounts.length === 0 ? (
                <p className="text-sm text-white/40">No bank accounts added yet.</p>
              ) : (
                bankAccounts.map((bank) => (
                  <div key={bank.id} className="flex flex-col gap-3 rounded-xl border border-white/10 bg-white/5 p-4 md:flex-row md:items-center md:justify-between">
                    <div>
                      <p className="text-sm font-semibold text-white">{bank.bankName}</p>
                      <p className="text-xs text-white/50">{bank.accountName || "Account"} | ****{String(bank.accountNumber || "0000").slice(-4)} | {bank.ifsc}</p>
                    </div>
                    <button type="button" onClick={() => setDefaultBank(bank.id)} className={`rounded-lg px-3 py-2 text-xs font-bold uppercase tracking-wider ${bank.isDefault ? "border border-emerald-400/40 bg-emerald-400/10 text-emerald-300" : "border border-white/20 text-white/70"}`}>
                      {bank.isDefault ? "Default Bank" : "Set Default"}
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="glass-card mt-8 rounded-2xl border border-white/10 p-8">
            <h2 className="mb-4 text-xl font-bold text-white">Saved Payment Methods</h2>
            {savedMethods.length === 0 ? (
              <p className="text-sm text-white/40">No saved payment methods yet.</p>
            ) : (
              <div className="space-y-3">
                {savedMethods.map((method) => (
                  <div key={method.id} className="rounded-xl border border-white/10 bg-white/5 p-4">
                    <p className="text-sm font-semibold text-white">{(method.label || method.type || "Method").toUpperCase()}</p>
                    <p className="text-xs text-white/50">
                      {method.type === "card"
                        ? `${getCardBrandLabel(normalizeCardBrand(method.provider || method.label))} ending ${
                            method.cardLast4 || "****"
                          }`
                        : method.type === "qr"
                        ? `UPI/QR ${method.upiId || "-"}`
                        : `${method.bankName || "Bank"} - ${method.ifsc || "-"}`}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {activeModal ? (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#151515] p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">{activeModal === "card" ? "Card Payment" : "QR Payment"}</h3>
              <button type="button" onClick={() => setActiveModal("")} className="text-sm text-white/60 hover:text-white">Close</button>
            </div>

            {activeModal === "card" ? (
              <form onSubmit={(e) => { e.preventDefault(); submitPayment("card"); }} className="space-y-3">
                <input type="text" placeholder="Card number" value={cardForm.cardNumber} onChange={(e) => setCardForm((prev) => ({ ...prev, cardNumber: e.target.value.replace(/[^\d\s]/g, "") }))} className="w-full rounded-xl border border-white/10 bg-surface-container-lowest px-4 py-3 text-white" required />
                <p className="text-xs font-semibold uppercase tracking-wider text-primary">Detected card type: {cardBrandLabel}</p>
                <input type="text" placeholder="Card holder name" value={cardForm.cardName} onChange={(e) => setCardForm((prev) => ({ ...prev, cardName: e.target.value }))} className="w-full rounded-xl border border-white/10 bg-surface-container-lowest px-4 py-3 text-white" required />
                <div className="grid grid-cols-2 gap-3">
                  <input type="text" placeholder="MM/YY" value={cardForm.expiry} onChange={(e) => setCardForm((prev) => ({ ...prev, expiry: e.target.value }))} className="w-full rounded-xl border border-white/10 bg-surface-container-lowest px-4 py-3 text-white" required />
                  <input type="password" placeholder="CVV" value={cardForm.cvv} onChange={(e) => setCardForm((prev) => ({ ...prev, cvv: e.target.value }))} className="w-full rounded-xl border border-white/10 bg-surface-container-lowest px-4 py-3 text-white" required />
                </div>
                <button type="submit" disabled={submitting} className="w-full rounded-xl bg-primary-container py-3 font-bold text-on-primary-container disabled:opacity-60">{submitting ? "Processing..." : `Pay ${formatMoney(amount)}`}</button>
              </form>
            ) : (
              <form onSubmit={(e) => { e.preventDefault(); submitPayment("upi"); }} className="space-y-4">
                <div className="rounded-xl border border-sky-400/30 bg-sky-400/10 p-4 text-center">
                  <p className="text-xs uppercase tracking-widest text-sky-200">Scan QR</p>
                  <p className="mt-2 text-sm font-semibold text-sky-100">UPI ID: pay@subtrack</p>
                </div>
                <input type="text" placeholder="UPI reference id" value={qrRef} onChange={(e) => setQrRef(e.target.value)} className="w-full rounded-xl border border-white/10 bg-surface-container-lowest px-4 py-3 text-white" required />
                <button type="submit" disabled={submitting} className="w-full rounded-xl bg-sky-500 py-3 font-bold text-sky-950 disabled:opacity-60">{submitting ? "Processing..." : `Confirm ${formatMoney(amount)}`}</button>
              </form>
            )}
          </div>
        </div>
      ) : null}
    </main>
  );
}
