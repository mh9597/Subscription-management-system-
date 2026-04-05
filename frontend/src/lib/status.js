const STATUS_ALIASES = {
  paid: "paid",
  complete: "paid",
  completed: "paid",
  success: "paid",
  successful: "paid",

  active: "active",
  running: "active",
  live: "active",

  pending: "pending",
  due: "pending",
  processing: "pending",
  queued: "pending",
  unpaid: "pending",

  cancelled: "cancelled",
  canceled: "cancelled",
  inactive: "cancelled",
  terminated: "cancelled",
  failed: "cancelled",

  paused: "paused",
  hold: "paused",
  on_hold: "paused",

  draft: "draft",
  overdue: "overdue",
  expired: "expired",
};

export function normalizeStatus(value) {
  const raw = String(value || "").trim().toLowerCase().replace(/[\s-]+/g, "_");
  return STATUS_ALIASES[raw] || "unknown";
}

export function formatStatusLabel(value) {
  const normalized = normalizeStatus(value);
  if (normalized === "unknown") return "Unknown";
  return normalized[0].toUpperCase() + normalized.slice(1);
}

export function statusClass(value) {
  const normalized = normalizeStatus(value);
  if (normalized === "paid" || normalized === "active") {
    return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
  }
  if (normalized === "pending" || normalized === "draft" || normalized === "overdue") {
    return "bg-orange-500/10 text-orange-400 border-orange-500/20";
  }
  if (normalized === "cancelled" || normalized === "expired") {
    return "bg-red-500/10 text-red-400 border-red-500/20";
  }
  if (normalized === "paused") {
    return "bg-sky-500/10 text-sky-400 border-sky-500/20";
  }
  return "bg-white/10 text-white/70 border-white/20";
}
