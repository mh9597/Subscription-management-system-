# Product Requirements Document (PRD)
## Subscription Management System Integration Plan

**Project:** Frontend + Backend Integration
**Date:** 2026-04-05
**Status:** Planning
**Prepared from actual codebase review**

---

## 1. Objective

Bring the existing Next.js frontend and Express/Prisma backend into a working end-to-end product by:

- fixing frontend/backend integration issues
- turning static frontend buttons and screens into dynamic flows
- adding missing backend endpoints and payloads required by the UI
- standardizing data contracts so frontend pages render live data reliably

This PRD is intended to be the working scope document for implementation.

---

## 2. Current Repo Reality

### Frontend

Primary frontend app:
- `frontend/` is the real application
- Stack: Next.js 16 + React 19
- Main API client: `frontend/src/lib/api.js`

Frontend status by area:
- `sign-in`, `sign-up`, dashboard overview, and subscriptions list have partial API integration
- `add`, `billing`, `analytics`, `payment`, `settings`, and subscription detail are mostly static UI
- top bar, sidebar, notifications, and several CTA buttons are still demo/static

Secondary UI source:
- `stitch_subscription_manager_ui/` contains static HTML/screens exported from design work
- this folder should be treated as design reference, not the live app source

### Backend

Primary backend app:
- Express server at repo root
- Prisma/PostgreSQL schema in `prisma/schema.prisma`
- Routes mounted in `server.js`

Backend status by area:
- auth, products, plans, subscriptions, invoices, payments, dashboard, discounts, and taxes exist
- several entities only support read/create, not full update workflows
- some response shapes are usable, but not yet aligned to all frontend needs
- auth middleware currently includes a demo bypass when no token is sent

---

## 3. Problem Statement

The frontend and backend are not fully integrated because the system currently has three categories of gaps:

### A. Integration mismatches

- frontend assumes API behaviors that backend does not fully support
- route/path assumptions are inconsistent in places
- auth behavior in development can hide real authorization bugs because requests without a token are auto-authenticated

### B. Static frontend experiences

The following pages are currently mostly static and need live data plus real actions:

- `frontend/src/app/(dashboard)/add/page.js`
- `frontend/src/app/(dashboard)/billing/page.js`
- `frontend/src/app/(dashboard)/analytics/page.js`
- `frontend/src/app/(dashboard)/payment/page.js`
- `frontend/src/app/(dashboard)/settings/page.js`
- `frontend/src/app/(dashboard)/subscriptions/[id]/page.js`

### C. Missing backend capabilities for dynamic UI

Examples already visible from the code:

- frontend includes `subscriptions.update()` but backend has no subscription update endpoint
- add-subscription UI needs product/plan selection flow, but current page is static
- billing page needs richer invoice/payment data and likely invoice download/export behavior
- settings page needs profile update and password change integration plus user preference persistence
- analytics page needs aggregated and chart-ready data, not hardcoded metrics
- payment methods page needs a real payment-method model or a temporary agreed fallback

---

## 4. Key Findings From Code Review

### Working pieces we can build on

- auth login/signup APIs already exist and return token + user
- dashboard overview already consumes:
  - `GET /api/dashboard`
  - `GET /api/subscriptions`
- subscriptions list already consumes:
  - `GET /api/subscriptions`
  - `PATCH /api/subscriptions/:id/cancel`
- backend already provides useful related data for subscriptions, invoices, and payments

### Confirmed mismatches and risks

- frontend dashboard routing appears to use `/dashboard`, while sidebar treats `/` as dashboard
- dashboard layout route group may cause active-nav confusion if not normalized
- `frontend/src/lib/api.js` defines `subscriptions.update()` but backend route/controller does not implement update
- subscription detail page is fully static even though `GET /api/subscriptions/:id` already exists
- billing page is static despite backend invoices/payments APIs already existing
- settings page is static even though backend already supports:
  - `GET /api/auth/me`
  - `PATCH /api/auth/profile`
  - `PATCH /api/auth/password`
- auth middleware auto-logs in the first user when token is missing; this is risky for real integration and testing
- invoice download route is referenced in frontend API client, but backend does not expose `/api/invoices/:id/download`
- payment methods UI has no backend model yet for saved cards/autopay settings

---

## 5. Product Scope

### In Scope

#### Phase 1: Stabilize integration foundation

- define frontend as `frontend/` and de-scope `stitch_subscription_manager_ui/` from runtime
- verify environment variable contract for API base URL
- align auth flow between frontend and backend
- remove or gate demo auth bypass for proper token-based testing
- normalize route usage and dashboard navigation behavior
- standardize API error handling and loading states

#### Phase 2: Make existing live pages fully reliable

- sign-in / sign-up end-to-end validation
- dashboard overview data reliability
- subscriptions list load, cancel, empty/error states
- subscription detail page wired to `GET /api/subscriptions/:id`

#### Phase 3: Convert static pages to dynamic

- add subscription flow
  - fetch products/plans
  - select plan
  - submit real subscription creation
- billing center
  - list invoices/payments from backend
  - filter and paginate on frontend first, backend later if needed
- analytics
  - replace hardcoded KPIs and charts with dashboard/analytics data
- settings
  - load current user
  - update profile
  - change password
- payment methods
  - implement a clear MVP approach for saved method display and autopay state

#### Phase 4: Backend gaps required by UI

- add subscription update endpoint
- add invoice download/export strategy or remove unsupported frontend action until implemented
- add analytics-specific aggregation endpoint if dashboard payload is insufficient
- add payment method/autopay support or define interim mock-backed scope
- improve response consistency across modules

### Out of Scope for this execution cycle

- third-party payment gateway integration such as Stripe or Razorpay
- real card tokenization/storage
- email engine and notification delivery
- multi-tenant roles/permissions redesign
- production deployment hardening
- complete redesign of existing UI language

---

## 6. Proposed Solution

### Solution Summary

We will execute this as an integration-first full-stack cleanup in phases:

1. make auth, routing, and API contracts trustworthy
2. connect pages that already have backend support
3. build missing backend endpoints only where the frontend truly needs them
4. convert static controls into real CRUD and user actions

### Technical Approach

#### Frontend

- keep Next.js app in `frontend/` as the single UI codebase
- centralize API calls through `frontend/src/lib/api.js`
- add page-level loading, empty, success, and error states
- replace hardcoded page data with API-driven state
- keep the existing design system/look unless a screen needs light structural cleanup for usability

#### Backend

- keep Express + Prisma structure
- extend current controllers/routes instead of rewriting architecture
- prefer small additive changes:
  - new endpoints
  - richer includes/selects
  - payload normalization
  - validation improvements

#### Data Contract Strategy

- each page should consume one clear payload shape
- API responses should keep the existing `{ data, message }` envelope
- frontend mapping logic should be minimized by shaping backend responses for UI consumption where useful

---

## 7. Detailed Scope By Screen

### 7.1 Auth

Current state:
- mostly wired

Work needed:
- confirm `NEXT_PUBLIC_API_URL`
- verify signup/login redirect behavior
- use `auth.me()` on app startup when token exists
- handle expired/invalid token consistently
- remove dependency on backend auto-auth bypass

Acceptance:
- user can sign up, sign in, refresh, and remain signed in
- invalid token logs user out cleanly

### 7.2 Dashboard Overview

Current state:
- partially dynamic

Work needed:
- verify dashboard route/layout behavior
- ensure recent payments and active subscriptions render from live data
- improve resilience when one request fails

Acceptance:
- dashboard loads real stats, active subscriptions, and recent payments without hardcoded fallback business data

### 7.3 Subscriptions List

Current state:
- dynamic list and cancel action exist

Work needed:
- add better error/feedback states
- optionally add optimistic update rollback
- support navigation consistency

Acceptance:
- subscriptions page lists live data and cancel action updates UI correctly

### 7.4 Subscription Detail

Current state:
- fully static

Work needed:
- use route param id
- load `GET /api/subscriptions/:id`
- render real plan, status, dates, invoices, payments
- wire cancel/change-plan/update-payment buttons to scoped actions or disable unsupported actions clearly

Acceptance:
- detail page shows real subscription data for the selected record

### 7.5 Add Subscription

Current state:
- static mock flow

Work needed:
- fetch available products and/or plans
- decide whether product -> plan or direct plan selection is the real flow
- capture dates and subscription creation payload
- submit `POST /api/subscriptions`
- redirect to detail/list page on success

Backend support required:
- possibly add friendlier list endpoints or richer plan/product associations

Acceptance:
- user can create a real subscription from UI without manual API calls

### 7.6 Billing

Current state:
- static invoice table and static metrics

Work needed:
- load invoices and payments from API
- calculate totals and due items dynamically
- wire invoice row actions
- remove fake export/download controls or implement supported version

Backend support required:
- likely invoice download/export endpoint if button remains

Acceptance:
- billing page shows real invoice/payment history and totals

### 7.7 Analytics

Current state:
- fully static KPIs and chart

Work needed:
- replace hardcoded values with real aggregate data
- render chart from backend trend data
- define final analytics metrics available in MVP

Backend support required:
- may reuse `GET /api/dashboard`
- if insufficient, add dedicated analytics endpoint

Acceptance:
- analytics page shows real subscription/payment trends

### 7.8 Settings

Current state:
- static forms and controls

Work needed:
- load actual user data
- wire profile update
- wire password change
- decide which preferences are real data vs UI-only placeholders

Backend support required:
- current auth endpoints cover profile/password
- preferences persistence may need a new user-preferences model if we include it in MVP

Acceptance:
- user can view and update real profile/account settings

### 7.9 Payment Methods

Current state:
- static cards and autopay UI

Work needed:
- decide MVP scope:
  - Option A: display invoice payment methods only, no saved cards
  - Option B: add saved payment methods + default method + autopay state

Recommendation:
- start with Option A or a light Option B schema to avoid blocking the rest of integration

Acceptance:
- page must reflect real backend-backed billing method information or be intentionally scoped down

---

## 8. Backend Scope Required

### Must Have

- subscription update endpoint
- consistent auth enforcement without silent auto-login in normal integration mode
- invoice route parity with frontend client or frontend client cleanup
- payload validation for subscription creation/update
- richer analytics aggregation if current dashboard payload is insufficient

### Nice to Have

- pagination/filtering on invoice/payment endpoints
- search/filter endpoints for products/plans/subscriptions
- enum normalization for statuses

---

## 9. Execution Plan

### Sprint 1: Integration Foundation

- confirm app entry points and route behavior
- fix auth flow and token validation
- remove/gate auth bypass
- align API client with real backend endpoints
- clean unsupported frontend API methods/actions

### Sprint 2: Existing API to Existing UI

- wire subscription detail page
- finish dashboard overview reliability
- harden subscriptions list interactions
- connect settings profile/password

### Sprint 3: Static to Dynamic Pages

- implement add subscription flow
- implement billing page live data
- implement analytics page live data
- define and implement payment methods MVP

### Sprint 4: QA and Cleanup

- regression testing for auth and protected routes
- error-state and loading-state polish
- data contract cleanup
- final UX consistency pass

---

## 10. Risks and Mitigations

### Risk 1: Current schema does not fully support desired UI

Example:
- payment methods, preferences, product-plan relationship depth

Mitigation:
- confirm MVP data model before implementing all static controls
- ship thin vertical slices instead of overbuilding schema

### Risk 2: Demo auth bypass hides bugs

Mitigation:
- disable bypass by default during integration
- allow bypass only through explicit dev flag if still needed

### Risk 3: Static design contains actions with no business logic behind them

Mitigation:
- classify each button as:
  - implement now
  - defer and disable
  - replace with read-only info

### Risk 4: Existing uncommitted repo changes

Mitigation:
- work incrementally and avoid overwriting unrelated backend/frontend edits

---

## 11. Acceptance Criteria

Project is considered successful for this scope when:

- frontend authenticates against backend without relying on auto-login bypass
- dashboard overview uses real backend data
- subscriptions list and detail pages are fully data-driven
- add subscription page creates real subscription records
- billing page shows live invoices/payments
- analytics page uses backend-derived metrics
- settings page updates real user profile/password
- every visible button on in-scope pages is either:
  - fully working
  - intentionally disabled
  - removed from MVP

---

## 12. Recommended Build Order

Recommended execution order:

1. auth and route normalization
2. subscription detail page
3. settings integration
4. add subscription flow
5. billing integration
6. analytics integration
7. payment methods MVP
8. QA and cleanup

This order gives the fastest path to visible progress while reducing rework.

---

## 13. What I Can Do Next

In the execution phase, I can handle:

- frontend/backend contract audit and cleanup
- API client fixes
- auth flow fixes
- backend route/controller additions
- dynamic page implementation in Next.js
- status/loading/error state handling
- phased verification after each slice

Recommended next step:

- start with **Phase 1: auth + route/API contract cleanup**, because it affects every other page and removes hidden integration problems early
