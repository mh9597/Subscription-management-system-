"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/",              icon: "grid_view",      label: "Dashboard" },
  { href: "/subscriptions", icon: "calendar_today",  label: "Subscriptions" },
  { href: "/calendar",      icon: "calendar_month",  label: "Calendar" },
  { href: "/analytics",     icon: "analytics",       label: "Analytics" },
  { href: "/billing",       icon: "payments",        label: "Payment" },
  { href: "/compare",       icon: "compare_arrows",  label: "Comparison" },
  { href: "/profile",       icon: "person",          label: "Profile" },
  { href: "/settings",      icon: "settings",        label: "Settings" },
];

export default function Sidebar() {
  const pathname = usePathname();

  const isActive = (href) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <aside className="fixed left-0 top-0 z-50 flex h-full h-screen w-64 flex-col border-r border-outline-variant/20 bg-background shadow-[40px_60px_60px_-15px_rgba(205,189,255,0.05)]">
      {/* Brand */}
      <div className="px-8 py-10">
        <span className="font-headline text-xl font-bold tracking-tighter text-primary">Luminous</span>
        <p className="mt-1 text-[0.75rem] font-medium uppercase tracking-widest text-white/40">Premium Plan</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 mt-4">
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={
              isActive(item.href)
                ? "flex items-center gap-4 rounded-r-full border-l-4 border-primary-container bg-white/5 px-6 py-4 font-semibold text-primary transition-all"
                : "flex items-center gap-4 text-white/50 hover:text-white px-6 py-4 transition-colors hover:bg-white/5"
            }
          >
            <span className="material-symbols-outlined">{item.icon}</span>
            <span className="font-label text-[0.75rem] uppercase tracking-widest">{item.label}</span>
          </Link>
        ))}
      </nav>

      {/* Bottom CTA */}
      <div className="p-6">
        <Link
          href="/add"
          className="block text-center w-full bg-primary-container text-on-primary-container font-bold py-4 rounded-xl hover:opacity-90 active:scale-95 transition-all text-sm"
        >
          New Subscription
        </Link>
      </div>
    </aside>
  );
}
