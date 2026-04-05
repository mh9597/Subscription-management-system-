# Release Checklist (Hackathon Demo Day)

## 1. Environment Ready
- [ ] Backend running at `http://localhost:5000` (`npm start` at repo root)
- [ ] Frontend running at `http://localhost:3000` (`cd frontend && npm run dev`)
- [ ] API health returns 200 at `GET /api/health`
- [ ] Demo account credentials available (admin + user)

## 2. Core Demo Flow
- [ ] Sign up a new user
- [ ] Log in with the same user
- [ ] Add a subscription from `/add`
- [ ] Verify it appears in `/subscriptions`
- [ ] Record payment from `/payment`
- [ ] Confirm invoice/payment visibility in `/billing`

## 3. Data Visibility Checks
- [ ] `/analytics` loads with live totals and transactions
- [ ] `/compare` loads with live plan/subscription data
- [ ] Status badges render consistently (`active`, `pending`, `paid`, `cancelled`)
- [ ] Empty states display clearly where no data exists

## 4. Reliability Checks
- [ ] Run smoke test: `npm run smoke:e2e`
- [ ] Confirm no blocking errors in backend console
- [ ] Confirm no blocking errors in frontend browser console

## 5. Final Presentation Setup
- [ ] Seed at least 1 active subscription and 1 payment before live demo
- [ ] Open tabs: Dashboard, Subscriptions, Payment, Analytics, Compare
- [ ] Keep fallback script ready: restart backend then refresh frontend
- [ ] Keep one-minute walkthrough order prepared
