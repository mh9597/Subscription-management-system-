"use client";

const ITEMS = [
  {
    id: "1",
    icon: "check_circle",
    iconClass: "text-emerald-400",
    chipClass: "bg-emerald-500/10",
    title: "Payment Recorded",
    text: "Latest invoice payment was captured successfully.",
    meta: "Just now",
  },
  {
    id: "2",
    icon: "add_circle",
    iconClass: "text-primary",
    chipClass: "bg-primary/10",
    title: "New Subscription Added",
    text: "A new subscription was added to your command center.",
    meta: "2h ago",
  },
  {
    id: "3",
    icon: "security",
    iconClass: "text-error",
    chipClass: "bg-error/10",
    title: "Security Alert",
    text: "A new login session was detected. Review it in settings.",
    meta: "5h ago",
  },
];

export default function NotificationCenter({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-[50]" onClick={onClose} />

      <div className="fixed right-6 top-20 z-[60] w-full max-w-sm overflow-hidden rounded-3xl border border-white/10 bg-[#131313]/85 shadow-2xl backdrop-blur-3xl">
        <div className="flex items-center justify-between border-b border-white/10 bg-white/5 p-5">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary">notifications</span>
            <h2 className="text-lg font-bold text-white">Notifications</h2>
          </div>
          <button className="text-[10px] font-bold uppercase tracking-widest text-primary hover:opacity-80">
            Mark all read
          </button>
        </div>

        <div className="max-h-[420px] overflow-y-auto py-2">
          {ITEMS.map((item) => (
            <div key={item.id} className="flex cursor-pointer gap-4 px-5 py-4 transition-all hover:bg-white/5">
              <div className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl ${item.chipClass}`}>
                <span className={`material-symbols-outlined ${item.iconClass}`}>{item.icon}</span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="mb-0.5 flex items-start justify-between gap-2">
                  <h3 className="truncate text-sm font-bold text-white">{item.title}</h3>
                  <span className="text-[9px] font-bold uppercase tracking-widest text-white/40">{item.meta}</span>
                </div>
                <p className="text-xs leading-relaxed text-white/60">{item.text}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-white/10 bg-white/5 p-4 text-center">
          <button className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-white/50 hover:text-white">
            View all activity
            <span className="material-symbols-outlined text-xs">arrow_forward</span>
          </button>
        </div>
      </div>
    </>
  );
}
