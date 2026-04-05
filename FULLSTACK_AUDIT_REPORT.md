# Fullstack Loophole Report
Date: 2026-04-05
Scope: `frontend/` + backend (`server.js`, `src/`, `prisma/`)

## Executive Summary

The project has strong UI progress, but backend authorization is currently too open for production-like behavior.  
The highest risk is **cross-user data exposure**: any authenticated user can read or modify other users' subscriptions, invoices, payments, and user lists.

There are also startup/config and data-consistency issues causing unstable frontend behavior (`Failed to fetch`, auth 500, inaccurate dashboard metrics).

---

## High Severity Findings

### 1) Cross-user data exposure across protected APIs (IDOR-style access)
Severity: P0

Affected backend files:
- `src/controllers/subscription.controller.js`
- `src/controllers/invoice.controller.js`
- `src/controllers/payment.controller.js`
- `src/controllers/dashboard.controller.js`

Issue:
- Endpoints marked "protected" only verify token existence.
- They do **not** scope queries by `req.user.userId` for normal users.
- Result: logged-in user can access global data, including other users' subscription and billing info.

Impact:
- Privacy breach
- Unauthorized data visibility
- Unauthorized actions on records not owned by requester

---

### 2) Missing role-based access control for admin-like endpoints
Severity: P0

Affected backend files:
- `src/routes/dashboard.routes.js` (`/api/dashboard/users`)
- `src/routes/product.routes.js` (create/update/delete)
- `src/routes/plan.routes.js` (create)
- `src/routes/discount.routes.js` (write)
- `src/routes/tax.routes.js` (write)

Issue:
- Any authenticated user can hit protected write/admin endpoints.
- No `role` checks are enforced in middleware or controllers.

Impact:
- Regular users can mutate global catalog/pricing/tax/discount data.

---

### 3) Subscription creation allows user impersonation
Severity: P0

Affected backend file:
- `src/controllers/subscription.controller.js`

Issue:
- `createSubscription` accepts `userId` from request body and uses it when present.
- Any authenticated user can create subscription for another user by passing their `userId`.

Impact:
- Broken ownership model
- Incorrect billing associations

---

## Medium Severity Findings

### 4) Auth signup/login can crash with 500 if `JWT_SECRET` is missing
Severity: P1

Affected backend file:
- `src/controllers/auth.controller.js`

Issue:
- `jwt.sign(...)` is called in signup/login without pre-check.
- If `JWT_SECRET` is undefined, signup/login fails as server error.
- This was observed during runtime checks.

Impact:
- Auth appears broken from frontend
- Users see non-actionable errors

Note:
- Auth middleware checks `JWT_SECRET`, but signup/login must also validate before signing.

---

### 5) Invoice status mismatch causes inaccurate dashboard overdue metric
Severity: P1

Affected backend files:
- `src/controllers/subscription.controller.js` (creates invoice status `Pending`)
- `src/controllers/dashboard.controller.js` (overdue checks only `Draft`)

Issue:
- Overdue invoice query filters `Draft`, while created invoices are `Pending`.
- Dashboard overdue count can be wrong or always zero.

Impact:
- Incorrect operational analytics

---

### 6) Missing input validation on subscription update status and dates
Severity: P1

Affected backend file:
- `src/controllers/subscription.controller.js`

Issue:
- `updateSubscription` accepts arbitrary `status`.
- Date logic (`startDate`, `endDate`) has no ordering or validity guard.

Impact:
- Invalid domain state stored in DB

---

## Low Severity / Product Gaps

### 7) Frontend still has static business pages not backed by APIs
Severity: P2

Affected frontend files:
- `frontend/src/app/(dashboard)/analytics/page.js`
- `frontend/src/app/(dashboard)/payment/page.js`
- `frontend/src/app/(dashboard)/compare/page.js`

Issue:
- These pages are static/demo content.
- User may assume data is live when it is not.

Impact:
- Product trust gap
- Inconsistent UX versus dynamic pages

---

### 8) Runtime resiliency: frontend shows network failure when backend is down
Severity: P2

Affected frontend file:
- `frontend/src/lib/api.js`

Status:
- Partially improved (clearer message was added).
- Still operationally dependent on backend process being manually up.

Impact:
- Hackathon demos can fail if backend process stops.

---

## Immediate Fix Priority (Suggested Order)

1. Enforce ownership scopes in subscription/invoice/payment/dashboard controllers.
2. Add role middleware (`admin`) for catalog/tax/discount/dashboard users endpoints.
3. In `createSubscription`, ignore body `userId` for non-admin users.
4. Add `JWT_SECRET` guard in signup/login controllers.
5. Normalize invoice status enum and dashboard queries.
6. Add strict validation for `updateSubscription` (`status` enum, date consistency).
7. Convert remaining static pages to API-backed or mark as demo placeholders.

---

## Suggested Hardening Rules

- Ownership rule:
  - Non-admin users only access records where `record.userId === req.user.userId`
- Admin rule:
  - Only `role === 'admin'` can access `/dashboard/users` and write global configs
- Validation rule:
  - Use centralized validators for status and date fields
- Consistency rule:
  - Use a fixed status set for invoices/subscriptions (`pending/paid/overdue`, etc.)

---

## Current Operational Note

During audit, backend uptime was inconsistent, which directly caused frontend signup `Failed to fetch`.  
Health endpoint to verify before frontend tests:

- `GET http://localhost:5000/api/health`

