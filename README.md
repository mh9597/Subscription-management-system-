# Subscription Management System

Full-stack subscription management platform with:
- Backend: `Express + Prisma + SQLite`
- Frontend: `Next.js 16 + React 19`

## Features
- JWT authentication (`signup`, `login`, `me`)
- Role-based access (`customer`, `admin`, `internal_user`)
- Subscription lifecycle (create, update, cancel, detail)
- Invoices and payments
- Dashboard analytics and calendar
- Payment methods and bank account management
- App preferences (theme + currency)

## Tech Stack
- Node.js
- Express
- Prisma ORM
- SQLite (local dev DB)
- Next.js (App Router)
- Tailwind CSS v4

## Project Structure
```text
.
├─ server.js                    # Backend entry
├─ src/                         # Backend routes/controllers/middleware
├─ prisma/
│  ├─ schema.prisma
│  └─ seed.js
└─ frontend/                    # Next.js app
```

## Prerequisites
- Node.js 18+ (recommended 20+)
- npm 9+
- Git

## 1) Clone
```bash
git clone https://github.com/mh9597/Subscription-management-system-.git
cd Subscription-management-system-
```

## 2) Setup Environment

### Backend env (`.env` in project root)
Copy from example:
```bash
cp .env.example .env
```

### Frontend env (`frontend/.env.local`)
Copy from example:
```bash
cp frontend/.env.example frontend/.env.local
```

## 3) Install Dependencies
```bash
# backend
npm install

# frontend
cd frontend
npm install
cd ..
```

## 4) Database Setup (Prisma + seed)
```bash
# generate prisma client
npx prisma generate

# seed demo data
npm run prisma:seed
```

If `npm run prisma:seed` is unavailable in your npm version, run:
```bash
node prisma/seed.js
```

## 5) Run App (Two Terminals)

### Terminal A: backend
```bash
npm run dev
```
Backend runs on `http://localhost:5000`

### Terminal B: frontend
```bash
cd frontend
npm run dev
```
Frontend runs on `http://localhost:3000`

## Demo Accounts (Seeded)
- Admin: `admin@test.com` / `admin123`
- Internal User: `internal@test.com` / `internal123`
- Customer example: `customer001@test.com` / `test123`

## Scripts

### Backend
- `npm run dev` - run backend with nodemon
- `npm run start` - run backend in production mode
- `npm run smoke:e2e` - smoke E2E checks

### Frontend
- `cd frontend && npm run dev` - dev server
- `cd frontend && npm run build` - production build
- `cd frontend && npm run start` - run production build
- `cd frontend && npm run lint` - lint

## API Base URL
Frontend uses:
- `NEXT_PUBLIC_API_URL` (default expected: `http://localhost:5000/api`)

## Notes
- Local development uses SQLite (`prisma/dev.db`).
- CORS allows common local ports and can be extended via `CORS_ORIGINS`.
- Role-scoped APIs are enforced server-side.

## Troubleshooting
- If auth fails, ensure `JWT_SECRET` is set in root `.env`.
- If frontend cannot reach backend, verify backend is running on `:5000` and `NEXT_PUBLIC_API_URL` is correct.
- If dashboard graph looks empty for a user, that account may not have payment history yet.

## License
ISC

