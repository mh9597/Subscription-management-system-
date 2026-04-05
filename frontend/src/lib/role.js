const ROLE_MAP = {
  user: "customer",
  customer: "customer",
  admin: "admin",
  internal: "internal_user",
  internal_user: "internal_user",
};

export function getRoleLabel(roleValue) {
  const normalized = String(roleValue || "").toLowerCase();
  return ROLE_MAP[normalized] || "customer";
}

export function getRoleChipClass(roleValue) {
  const role = getRoleLabel(roleValue);
  if (role === "admin") {
    return "border-amber-400/40 bg-amber-400/10 text-amber-300";
  }
  if (role === "internal_user") {
    return "border-sky-400/40 bg-sky-400/10 text-sky-300";
  }
  return "border-emerald-400/40 bg-emerald-400/10 text-emerald-300";
}
