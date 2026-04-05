const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export function getApiBase() {
  return API_BASE;
}

export function getAuthHeaders(extra = {}) {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  return {
    ...(token && { Authorization: `Bearer ${token}` }),
    ...extra,
  };
}

/**
 * Core fetch wrapper — auto-attaches JWT, handles errors
 */
async function request(endpoint, options = {}) {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const headers = {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  let res;
  try {
    res = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });
  } catch (err) {
    throw new Error(`API server not reachable at ${API_BASE}. Start backend on port 5000.`);
  }

  let json = { data: null, message: "Request completed" };
  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    json = await res.json();
  }

  if (!res.ok) {
    if (res.status === 401 && typeof window !== "undefined") {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.dispatchEvent(new Event("auth:logout"));
    }
    throw new Error(json.message || "Something went wrong");
  }

  return json;
}

/* ─── Auth ──────────────────────────────────────────── */
export const auth = {
  login: (email, password) =>
    request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  signup: (name, email, password) =>
    request("/auth/signup", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    }),

  me: () => request("/auth/me"),

  updateProfile: (data) =>
    request("/auth/profile", {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  changePassword: (currentPassword, newPassword) =>
    request("/auth/password", {
      method: "PATCH",
      body: JSON.stringify({ currentPassword, newPassword }),
    }),
};

/* ─── Dashboard ─────────────────────────────────────── */
export const dashboard = {
  getStats: () => request("/dashboard"),
  getUsers: () => request("/dashboard/users"),
  getCalendar: () => request("/dashboard/calendar"),
};

/* ─── Subscriptions ─────────────────────────────────── */
export const subscriptions = {
  getAll: () => request("/subscriptions"),
  getById: (id) => request(`/subscriptions/${id}`),

  create: (data) =>
    request("/subscriptions", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  update: (id, data) =>
    request(`/subscriptions/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  cancel: (id) =>
    request(`/subscriptions/${id}/cancel`, {
      method: "PATCH",
    }),
};

/* ─── Invoices ──────────────────────────────────────── */
export const invoices = {
  getAll: () => request("/invoices"),
  getById: (id) => request(`/invoices/${id}`),
  downloadById: async (id, format = "pdf") => {
    const qs = new URLSearchParams({ format });
    const res = await fetch(`${API_BASE}/invoices/${id}/download?${qs.toString()}`, {
      method: "GET",
      headers: getAuthHeaders(),
    });

    if (!res.ok) {
      let errorMessage = "Failed to download invoice";
      try {
        const json = await res.json();
        errorMessage = json.message || errorMessage;
      } catch {
        // no-op
      }
      throw new Error(errorMessage);
    }

    return res;
  },
};

/* ─── Payments ──────────────────────────────────────── */
export const payments = {
  getAll: () => request("/payments"),
  getById: (id) => request(`/payments/${id}`),

  create: (data) =>
    request("/payments", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};

export const paymentMethods = {
  getAll: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/payments/methods${qs ? `?${qs}` : ""}`);
  },
  getById: (id) => request(`/payments/methods/${id}`),
  create: (data) =>
    request("/payments/methods", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (id, data) =>
    request(`/payments/methods/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  remove: (id) =>
    request(`/payments/methods/${id}`, {
      method: "DELETE",
    }),
};

export const bankAccounts = {
  getAll: () => request("/payments/bank-accounts"),
  getById: (id) => request(`/payments/bank-accounts/${id}`),
  create: (data) =>
    request("/payments/bank-accounts", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (id, data) =>
    request(`/payments/bank-accounts/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  remove: (id) =>
    request(`/payments/bank-accounts/${id}`, {
      method: "DELETE",
    }),
};

/* ─── Plans ─────────────────────────────────────────── */
export const plans = {
  getAll: () => request("/plans"),
  getById: (id) => request(`/plans/${id}`),

  create: (data) =>
    request("/plans", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};

/* ─── Products ──────────────────────────────────────── */
export const products = {
  getAll: () => request("/products"),
  getById: (id) => request(`/products/${id}`),
};

/* ─── Discounts ─────────────────────────────────────── */
export const discounts = {
  getAll: () => request("/discounts"),
  getEligibility: (userId) =>
    request(`/discounts/eligibility${userId ? `?userId=${encodeURIComponent(userId)}` : ""}`),
};

/* ─── Taxes ──────────────────────────────────────────── */
export const taxes = {
  getAll: () => request("/taxes"),
};
