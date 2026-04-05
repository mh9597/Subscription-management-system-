"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

function fmtDate(value) {
  const d = value ? new Date(value) : null;
  if (!d || Number.isNaN(d.getTime())) return "Not available";
  return d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

function PaymentSuccessContent() {
  const params = useSearchParams();
  const service = params.get("service") || "Subscription";
  const amount = Number(params.get("amount") || "0");
  const renewalDate = params.get("renewalDate") || "";
  const method = params.get("method") || "Card";
  const txn = params.get("txn") || "TXN-PENDING";

  return (
    <>
      <div className="pointer-events-none fixed left-[-10%] top-[-10%] h-[50%] w-[50%] rounded-full bg-[#ff5722]/10 blur-[120px]" />
      <div className="pointer-events-none fixed bottom-[-10%] right-[-10%] h-[50%] w-[50%] rounded-full bg-[#5203d5]/10 blur-[120px]" />

      <div className="fixed left-8 top-8 z-10 flex items-center gap-2 opacity-80">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#ff5722]">
          <span className="material-symbols-outlined text-xl text-white">diamond</span>
        </div>
        <span className="font-headline text-xl font-black tracking-tighter text-white">Luminous Obsidian</span>
      </div>

      <main className="relative z-10 flex min-h-screen w-full flex-col items-center justify-center p-6">
        <div className="w-full max-w-xl">
          <div className="mb-10 flex flex-col items-center text-center">
            <div className="relative mb-8">
              <div className="glass-panel relative flex h-32 w-32 items-center justify-center overflow-hidden rounded-full border border-[#5b4039]/15" style={{ boxShadow: "0 0 80px rgba(255, 87, 34, 0.15)" }}>
                <div className="absolute inset-0 bg-gradient-to-tr from-[#ff5722]/20 to-transparent" />
                <span className="material-symbols-outlined text-6xl text-[#ff5722]" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
              </div>
              <div className="absolute -right-2 -top-2 h-4 w-4 rounded-full bg-[#ff5722] opacity-50 blur-sm" />
              <div className="absolute -left-6 bottom-4 h-6 w-6 rounded-full bg-[#cdbdff] opacity-30 blur-md" />
            </div>
            <h1 className="mb-2 text-4xl font-bold tracking-tight">Payment Successful</h1>
            <p className="max-w-sm text-lg text-[#e4beb4]">Your subscription has been renewed successfully.</p>
          </div>

          <div className="glass-panel relative mb-8 space-y-8 overflow-hidden rounded-[2rem] border border-[#5b4039]/15 p-8">
            <div className="absolute right-0 top-0 h-32 w-32 bg-[#ffb5a0]/5 blur-3xl" />

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-5">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#5b4039]/15 bg-[#353534]">
                  <span className="material-symbols-outlined text-3xl text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>subscriptions</span>
                </div>
                <div>
                  <span className="mb-1 block text-xs uppercase tracking-widest text-[#ffb5a0]">Service Provider</span>
                  <h2 className="font-headline text-2xl font-bold text-white">{service}</h2>
                </div>
              </div>
              <div className="text-right">
                <span className="mb-1 block text-xs uppercase tracking-widest text-[#e4beb4]">Total Paid</span>
                <p className="font-headline text-3xl font-extrabold text-white">${amount.toFixed(2)}</p>
              </div>
            </div>

            <div className="h-px w-full bg-white/5" />

            <div className="grid grid-cols-2 gap-y-8">
              <div>
                <span className="mb-2 block text-xs uppercase tracking-widest text-[#e4beb4]">Next Renewal</span>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-sm text-[#ffb5a0]">calendar_today</span>
                  <p className="font-medium text-white">{fmtDate(renewalDate)}</p>
                </div>
              </div>
              <div>
                <span className="mb-2 block text-xs uppercase tracking-widest text-[#e4beb4]">Payment Method</span>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-sm text-[#cdbdff]">credit_card</span>
                  <p className="font-medium text-white">{method}</p>
                </div>
              </div>
              <div>
                <span className="mb-2 block text-xs uppercase tracking-widest text-[#e4beb4]">Transaction ID</span>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-sm text-[#e4beb4]">receipt_long</span>
                  <p className="font-mono text-sm text-[#e4beb4]">{txn}</p>
                </div>
              </div>
              <div>
                <span className="mb-2 block text-xs uppercase tracking-widest text-[#e4beb4]">Status</span>
                <div className="inline-flex items-center gap-1.5 rounded-full border border-[#ff5722]/20 bg-[#ff5722]/10 px-3 py-1">
                  <div className="h-1.5 w-1.5 rounded-full bg-[#ff5722]" />
                  <p className="text-xs font-bold uppercase tracking-wider text-[#ff5722]">Secured</p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Link href="/" className="flex items-center justify-center gap-2 rounded-xl bg-[#ff5722] px-8 py-5 font-headline text-lg font-bold text-[#541200] shadow-[0_20px_40px_rgba(255,87,34,0.2)] transition-all duration-300 hover:scale-[1.02] active:scale-95">
              Go to Dashboard
              <span className="material-symbols-outlined">arrow_forward</span>
            </Link>
            <Link href="/billing" className="glass-panel flex items-center justify-center gap-2 rounded-xl border border-[#5b4039]/15 px-8 py-5 font-headline text-lg font-bold text-white transition-all duration-300 hover:bg-white/10 active:scale-95">
              <span className="material-symbols-outlined">description</span>
              View Invoice
            </Link>
          </div>

          <footer className="mt-12 text-center">
            <p className="flex items-center justify-center gap-2 text-sm text-[#e4beb4]">
              <span className="material-symbols-outlined text-sm">shield</span>
              This transaction is encrypted with 256-bit SSL security.
            </p>
          </footer>
        </div>
      </main>
    </>
  );
}

export default function PaymentSuccess() {
  return (
    <Suspense fallback={<main className="flex min-h-screen items-center justify-center text-white/60">Loading payment summary...</main>}>
      <PaymentSuccessContent />
    </Suspense>
  );
}
