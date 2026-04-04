# Technical Requirements Document (TRD)
## SubTrack — Subscription Management System

**Hackathon Project | Team Size: 3 | Backend: Krish**
**Date:** April 2026 | **Version:** 1.0

---

## 1. Tech Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Node.js (v18+) |
| Framework | Express.js |
| ORM | Prisma |
| Database | PostgreSQL (`subtrack` DB on port 5432) |
| Auth | bcryptjs + jsonwebtoken (JWT) |
| Dev Server | nodemon |
| Environment | dotenv |
| CORS | cors package |
| Frontend (expected) | React / Vite on `http://localhost:5173` |

---

## 2. Project Structure

```
/
├── src/
│   ├── controllers/         # Business logic
│   │   ├── auth.controller.js
│   │   ├── product.controller.js
│   │   ├── plan.controller.js
│   │   ├── subscription.controller.js
│   │   ├── invoice.controller.js
│   │   └── payment.controller.js
│   ├── routes/              # Express routers
│   │   ├── auth.routes.js
│   │   ├── product.routes.js
│   │   ├── plan.routes.js
│   │   ├── subscription.routes.js
│   │   ├── invoice.routes.js
│   │   └── payment.routes.js
│   ├── middleware/
│   │   └── auth.middleware.js  # JWT verify middleware
│   └── config/
│       └── prisma.js           # Prisma client singleton
├── prisma/
│   └── schema.prisma           # DB schema (8 models)
├── server.js                   # Entry point
├── .env                        # Secrets (not committed)
├── .gitignore
└── package.json
```

---

## 3. Database Schema (8 Tables)

### 3.1 Model: `User`
| Field | Type | Notes |
|-------|------|-------|
| id | String (cuid) | PK |
| name | String | |
| email | String | Unique |
| password | String | bcrypt hashed |
| role | Enum (ADMIN, CUSTOMER) | Default: CUSTOMER |
| createdAt | DateTime | |
| updatedAt | DateTime | |

### 3.2 Model: `Product`
| Field | Type | Notes |
|-------|------|-------|
| id | String (cuid) | PK |
| name | String | |
| description | String? | |
| category | String | |
| createdAt | DateTime | |
| plans | Plan[] | Relation |

### 3.3 Model: `Plan`
| Field | Type | Notes |
|-------|------|-------|
| id | String (cuid) | PK |
| name | String | |
| price | Float | |
| billingCycle | Enum (MONTHLY, ANNUAL) | |
| features | String[] | |
| productId | String | FK → Product |
| subscriptions | Subscription[] | Relation |

### 3.4 Model: `Subscription`
| Field | Type | Notes |
|-------|------|-------|
| id | String (cuid) | PK |
| userId | String | FK → User |
| planId | String | FK → Plan |
| startDate | DateTime | |
| endDate | DateTime | |
| status | Enum (ACTIVE, CANCELLED, EXPIRED) | |
| invoices | Invoice[] | Relation |

### 3.5 Model: `Invoice`
| Field | Type | Notes |
|-------|------|-------|
| id | String (cuid) | PK |
| subscriptionId | String | FK → Subscription |
| amount | Float | |
| tax | Float | Default: 0 |
| total | Float | |
| status | Enum (PENDING, PAID, OVERDUE) | |
| dueDate | DateTime | |
| payments | Payment[] | Relation |

### 3.6 Model: `Payment`
| Field | Type | Notes |
|-------|------|-------|
| id | String (cuid) | PK |
| invoiceId | String | FK → Invoice |
| amount | Float | |
| method | String | (card, upi, etc.) |
| status | Enum (SUCCESS, FAILED) | |
| paidAt | DateTime | |

### 3.7 Model: `Category` *(optional helper)*
| Field | Type | Notes |
|-------|------|-------|
| id | String (cuid) | PK |
| name | String | Unique |
| products | Product[] | Relation |

### 3.8 Model: `AuditLog` *(optional)*
| Field | Type | Notes |
|-------|------|-------|
| id | String (cuid) | PK |
| userId | String | FK → User |
| action | String | |
| entity | String | |
| entityId | String | |
| createdAt | DateTime | |

---

## 4. API Endpoints (14 Routes)

### Auth
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/signup` | ❌ | Register new user |
| POST | `/api/auth/login` | ❌ | Login, returns JWT |

### Products
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/products` | ✅ | List all products |
| POST | `/api/products` | ✅ | Create product |
| PUT | `/api/products/:id` | ✅ | Update product |
| DELETE | `/api/products/:id` | ✅ | Delete product |

### Plans
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/plans` | ✅ | List all plans |
| POST | `/api/plans` | ✅ | Create plan |

### Subscriptions
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/subscriptions` | ✅ | List user subscriptions |
| POST | `/api/subscriptions` | ✅ | Create subscription |
| PATCH | `/api/subscriptions/:id/cancel` | ✅ | Cancel subscription |

### Invoices
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/invoices` | ✅ | List invoices |
| GET | `/api/invoices/:id` | ✅ | Get single invoice |

### Payments
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/payments` | ✅ | Record a payment |

---

## 5. Authentication Flow

```
Client                          Server
  |                               |
  |-- POST /api/auth/signup ----->|
  |                               | Hash password (bcrypt, 10 rounds)
  |                               | Save User to DB
  |<-- { token: JWT } -----------|
  |                               |
  |-- POST /api/auth/login ------>|
  |                               | Compare hash
  |                               | Sign JWT (HS256, JWT_SECRET)
  |<-- { token: JWT } -----------|
  |                               |
  |-- GET /api/products           |
  |   Authorization: Bearer <JWT>|
  |                               | Verify token (middleware)
  |<-- 200 products[] -----------|
```

### JWT Payload
```json
{
  "userId": "cuid...",
  "role": "CUSTOMER",
  "iat": 1712345678,
  "exp": 1712432078
}
```
- **Expiry:** 24 hours
- **Algorithm:** HS256

---

## 6. Environment Variables

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/subtrack"
JWT_SECRET="subtrack_secret_2024"
PORT=5000
```

---

## 7. Error Response Format

All API errors follow this shape:
```json
{
  "message": "Human-readable error description",
  "error": "Optional technical details"
}
```

All success responses:
```json
{
  "data": { ... },
  "message": "OK"
}
```

---

## 8. Development Workflow (from Image)

### Phase 1 — Plan
- [x] Schema design (8 tables, Prisma)
- [x] API surface plan (14 endpoints)

### Phase 2 — Build
- [x] Step 03: Generate `schema.prisma`, run `prisma migrate`
- [x] Step 04: Auth routes (`/signup`, `/login`) with bcrypt + JWT
- [x] Step 05: CRUD routes (Products, Plans, Subscriptions, Invoices, Payments)

### Phase 3 — Test & Push
- [x] Step 06: Test with curl / Postman, validate all 14 endpoints
- [ ] Step 07: Push `backend` branch → create PR for team merge

---

## 9. Scripts

```json
{
  "dev": "nodemon server.js",
  "start": "node server.js"
}
```

- Run dev server: `npm run dev`
- Health check: `GET http://localhost:5000/api/health` → `{ data: "Server running", message: "OK" }`

---

## 10. Git Strategy

| Branch | Purpose |
|--------|---------|
| `main` | Production-ready code |
| `backend` | Krish's backend work (this branch) |
| `frontend` | Member 2's UI work |

- Krish pushes to `backend` → opens PR → Vraj reviews and merges to `main`
