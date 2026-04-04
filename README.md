# 🚀 SubTrack: Subscription Management System (Backend)

A robust, secure, and production-ready Node.js backend for managing subscriptions, billing, invoices, and payments. Engineered for scale with **Express.js**, **Prisma ORM**, and **PostgreSQL**.

---

## ✨ Features

- **🔐 Secure Authentication:** JWT-based auth with bcrypt password hashing and express-rate-limit brute-force protection.
- **🔄 Subscription Lifecycle:** Create plans, subscribe users, and handle auto-generation of draft invoices instantly upon subscription creation.
- **💳 Atomic Payments:** Secure payment processing endpoints that update invoice statuses automatically in single Prisma transactions to prevent data corruption.
- **🛡️ Security First:** Hardened with `helmet` headers, 10kb request limits (anti JSON payload bombs), CORS specifically for Vite/React frontends, and environment-driven query logging limits.
- **📊 Financial Analytics:** Dedicated dashboard endpoints aggregating total revenue, active subscriptions, overdue invoices, and recent transaction history.
- **🧩 Extensible Billing:** Full CRUD support for Taxes and Discounts (fixed and percentage based).

---

## 🛠️ Technology Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** PostgreSQL
- **ORM:** Prisma
- **Security:** Helmet, express-rate-limit, jsonwebtoken, CORS
- **Testing:** Custom comprehensive node runner

---

## 🚦 Getting Started (Frontend Developers)

Follow these instructions to spin up the backend locally on your machine to build the UI against it.

### 1. Prerequisites
- Node.js (v18+)
- PostgreSQL Database running locally (or Dockerized)

### 2. Installation
Clone the repository, switch to the `backend` branch, and install dependencies:
```bash
git pull origin backend
npm install
```

### 3. Environment Setup
Create a `.env` file in the root directory:
```env
# Database Connection
DATABASE_URL="postgresql://postgres:root@localhost:5432/subtrack"

# JWT Config
JWT_SECRET="subtrack_$uP3r_$3cR3t_k3y_2025_!@#hackathon_secure"
JWT_EXPIRES_IN="7d"

# Server
PORT=5000
NODE_ENV=development
```

### 4. Database Initialization
Sync the database schema with Prisma (this creates tables but no mock data yet):
```bash
npx prisma generate
npx prisma db push
```

### 5. Start Server
Run the local development server:
```bash
node server.js
```
*Server runs on `http://localhost:5000`. Test via `http://localhost:5000/api/health`.*

---

## 📚 API Reference Overview

*Note: All endpoints (except Auth, GET health, GET products, GET plans, GET taxes, GET discounts) require the `Authorization: Bearer <TOKEN>` header.*

| Group | Endpoint | Method | Description |
|-------|----------|--------|-------------|
| **Auth** | `/api/auth/signup` | POST | Register a new user |
| | `/api/auth/login` | POST | Authenticate & get JWT |
| **Subscriptions**| `/api/subscriptions` | POST | Create subscription (triggers auto Invoice) |
| | `/api/subscriptions/:id/cancel`| PATCH | Cancel active subscription |
| | `/api/subscriptions` | GET | List all subscriptions |
| **Billing** | `/api/invoices` | GET | List all invoices |
| | `/api/invoices/:id` | GET | Get specific invoice with history |
| | `/api/payments` | POST | Record a payment & mark paid |
| **Dashboard** | `/api/dashboard` | GET | Get core financial metrics |
| **Catalogs** | `/api/products` \| `/api/plans` | CRUD | Manage products and plans |
| **Add-ons** | `/api/discounts` \| `/api/taxes` | CRUD | Setup percentages / fixed discounts and tax rates |

---

## 🛡️ Hackathon Security Notes
- Rate limit set to **20 login attempts per 15 mins** for rapid local testing without triggering lockouts.
- Graceful `SIGINT/SIGTERM` enabled—never force-kills midway through a DB write.
