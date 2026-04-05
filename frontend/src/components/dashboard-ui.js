import { formatStatusLabel, statusClass } from "@/lib/status";

export function StatusBadge({ status, className = "" }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-[10px] font-black uppercase tracking-wider ${statusClass(
        status
      )} ${className}`}
    >
      {formatStatusLabel(status)}
    </span>
  );
}

export function LoadingBar({ widthClass = "w-full" }) {
  return <div className={`h-3 animate-pulse rounded bg-white/10 ${widthClass}`} />;
}

export function MetricSkeleton() {
  return (
    <div className="glass-card rounded-2xl border border-white/10 p-6">
      <LoadingBar widthClass="w-24" />
      <div className="mt-4 h-8 w-20 animate-pulse rounded bg-white/10" />
    </div>
  );
}

export function EmptyState({ title, subtitle, action }) {
  return (
    <div className="rounded-2xl border border-dashed border-white/20 bg-white/5 px-6 py-10 text-center">
      <p className="text-sm font-semibold text-white">{title}</p>
      {subtitle ? <p className="mt-2 text-sm text-white/55">{subtitle}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
