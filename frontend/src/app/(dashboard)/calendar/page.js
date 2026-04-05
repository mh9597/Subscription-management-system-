"use client";

import { useEffect, useMemo, useState } from "react";
import { dashboard as dashboardAPI } from "@/lib/api";
import { formatDisplayCurrencyFromUSD } from "@/lib/currency";
import { useAppPreferences } from "@/context/AppPreferencesContext";

const EVENT_STYLE = {
  subscription: "bg-primary/20 text-primary border-primary/30",
  invoice: "bg-amber-400/20 text-amber-300 border-amber-400/30",
  payment: "bg-emerald-400/20 text-emerald-300 border-emerald-400/30",
};

function toKey(date) {
  const d = new Date(date);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export default function CalendarPage() {
  const { preferences } = useAppPreferences();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [focusDate, setFocusDate] = useState(new Date());
  const displayCurrency = preferences.currency || "usd";
  const formatMoney = (value) => formatDisplayCurrencyFromUSD(value, displayCurrency);

  useEffect(() => {
    async function load() {
      setError("");
      setLoading(true);
      try {
        const res = await dashboardAPI.getCalendar();
        const normalized = (res.data?.events || []).map((event) => ({
          id: event.id,
          type: event.type?.includes("subscription")
            ? "subscription"
            : event.type?.includes("invoice")
            ? "invoice"
            : "payment",
          title: event.title,
          amount: Number(event.metadata?.amount || event.metadata?.totalAmount || 0),
          date: event.date,
        }));
        setEvents(normalized);
      } catch (err) {
        setError(err.message || "Failed to load calendar.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const monthLabel = focusDate.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const monthStart = new Date(focusDate.getFullYear(), focusDate.getMonth(), 1);
  const monthEnd = new Date(focusDate.getFullYear(), focusDate.getMonth() + 1, 0);
  const leadingDays = monthStart.getDay();
  const daysInMonth = monthEnd.getDate();

  const calendarCells = useMemo(() => {
    const cells = [];
    for (let i = 0; i < leadingDays; i += 1) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      cells.push(new Date(focusDate.getFullYear(), focusDate.getMonth(), day));
    }
    return cells;
  }, [daysInMonth, focusDate, leadingDays]);

  const eventsByDate = useMemo(() => {
    const map = new Map();
    events.forEach((event) => {
      const key = toKey(event.date);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(event);
    });
    return map;
  }, [events]);

  const upcomingEvents = useMemo(() => {
    const now = new Date();
    return events.filter((event) => new Date(event.date) >= now).slice(0, 12);
  }, [events]);

  return (
    <main className="ml-64 min-h-screen px-8 pb-12 pt-28">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-white/40">Calendar</p>
          <h1 className="text-3xl font-bold text-white">Subscriptions, Invoices, Payments</h1>
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setFocusDate(new Date(focusDate.getFullYear(), focusDate.getMonth() - 1, 1))}
            className="rounded-xl border border-white/20 px-4 py-2 text-sm font-semibold text-white/80"
          >
            Previous
          </button>
          <button
            type="button"
            onClick={() => setFocusDate(new Date())}
            className="rounded-xl border border-primary/40 bg-primary/10 px-4 py-2 text-sm font-semibold text-primary"
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => setFocusDate(new Date(focusDate.getFullYear(), focusDate.getMonth() + 1, 1))}
            className="rounded-xl border border-white/20 px-4 py-2 text-sm font-semibold text-white/80"
          >
            Next
          </button>
        </div>
      </div>

      {error ? (
        <div className="mb-6 rounded-xl border border-error/30 bg-error-container/20 p-4 text-sm text-error">
          {error}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="glass-panel rounded-2xl border border-white/10 p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">{monthLabel}</h2>
            <p className="text-xs text-white/40">{loading ? "Loading..." : `${events.length} tracked events`}</p>
          </div>

          <div className="grid grid-cols-7 gap-2 text-center text-[11px] uppercase tracking-widest text-white/40">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <div key={day}>{day}</div>
            ))}
          </div>

          <div className="mt-3 grid grid-cols-7 gap-2">
            {calendarCells.map((cell, idx) => {
              if (!cell) return <div key={`empty-${idx}`} className="h-24 rounded-xl bg-transparent" />;
              const key = toKey(cell);
              const dayEvents = eventsByDate.get(key) || [];
              const isToday = toKey(cell) === toKey(new Date());
              return (
                <div
                  key={key}
                  className={`h-24 rounded-xl border p-2 ${
                    isToday ? "border-primary/50 bg-primary/10" : "border-white/10 bg-white/[0.02]"
                  }`}
                >
                  <p className="text-xs font-bold text-white">{cell.getDate()}</p>
                  <div className="mt-2 space-y-1">
                    {dayEvents.slice(0, 2).map((event) => (
                      <div
                        key={event.id}
                        className={`truncate rounded-md border px-1.5 py-0.5 text-[10px] ${EVENT_STYLE[event.type]}`}
                        title={event.title}
                      >
                        {event.type}
                      </div>
                    ))}
                    {dayEvents.length > 2 ? (
                      <p className="text-[10px] text-white/50">+{dayEvents.length - 2} more</p>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="glass-panel rounded-2xl border border-white/10 p-6">
          <h2 className="mb-4 text-lg font-bold text-white">Upcoming</h2>
          <div className="space-y-3">
            {loading ? (
              <p className="text-sm text-white/40">Loading events...</p>
            ) : upcomingEvents.length === 0 ? (
              <p className="text-sm text-white/40">No upcoming events.</p>
            ) : (
              upcomingEvents.map((event) => (
                <div key={event.id} className="rounded-xl border border-white/10 bg-white/5 p-3">
                  <p className="text-sm font-semibold text-white">{event.title}</p>
                  <p className="text-xs text-white/50">
                    {new Date(event.date).toLocaleDateString("en-US")} • {event.type}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-primary">{formatMoney(event.amount)}</p>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
