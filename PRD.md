# Product Requirements Document (PRD)
## SubTrack — Subscription Management System

**Hackathon Project | Team Size: 3 | Role: Backend (Krish)**
**Date:** April 2026 | **Version:** 1.0

---

## 1. Product Overview

**SubTrack** is a web-based Subscription Management System that enables businesses to manage their products, subscription plans, customers, invoices, and payment lifecycles in one unified platform.

### Vision
> Simplify recurring billing and subscription management for businesses of all sizes.

### Goals
- Allow businesses to create and manage SaaS-style subscription plans
- Handle recurring payments and generate invoices automatically
- Provide customers with a self-serve portal to manage their subscriptions
- Deliver a clean REST API backend consumable by any frontend framework

---

## 2. Team & Responsibilities

| Member | Role | Responsibility |
|--------|------|---------------|
| Krish | Backend Developer | Express API, Prisma ORM, Auth, CRUD routes, DB schema |
| Member 2 | Frontend Developer | React/Vue UI, API integration |
| Member 3 | Full-stack / DevOps | Deployment, testing, UI polish |

---

## 3. User Personas

### 3.1 Business Admin
- Creates and manages products and subscription plans
- Views all active subscriptions and invoices
- Manages payment history

### 3.2 Customer / Subscriber
- Signs up and logs in to the platform
- Browses available plans
- Subscribes, upgrades, or cancels plans
- Views their invoices and payment status

---

## 4. Core Features

### 4.1 Authentication
- **User Registration** (`POST /api/auth/signup`)
  - Name, email, password (hashed with bcrypt)
  - Returns JWT token
- **User Login** (`POST /api/auth/login`)
  - Email + password validation
  - Returns JWT token for subsequent requests

### 4.2 Products
- Create, read, update, delete products
- Each product belongs to a category
- Products can have multiple subscription plans

### 4.3 Subscription Plans
- Define billing cycle (monthly, annual)
- Set price, features list, and max users
- Link to a product

### 4.4 Subscriptions
- A customer subscribes to a plan
- Tracks start date, end date, status (active, cancelled, expired)
- Supports cancellation

### 4.5 Invoices
- Auto-generated on subscription creation
- Contains line items, subtotal, tax, total
- Status: pending, paid, overdue

### 4.6 Payments
- Record payment against an invoice
- Payment method, amount, date, status (success, failed)
- Update invoice status upon successful payment

---

## 5. Out of Scope (Hackathon MVP)
- Real payment gateway integration (Stripe/Razorpay)
- Email notifications
- Admin dashboard analytics
- Multi-tenancy

---

## 6. Non-Functional Requirements

| Requirement | Target |
|-------------|--------|
| API Response Time | < 300ms for standard CRUD |
| Authentication | JWT-based, stateless |
| Security | Password hashing (bcrypt), protected routes via middleware |
| CORS | Enabled for `http://localhost:5173` (frontend dev server) |
| Environment Config | All secrets in `.env`, never committed to git |

---

## 7. Success Criteria (Hackathon Demo)
- [ ] User can sign up and log in
- [ ] Admin can create a product + plan
- [ ] Customer can subscribe to a plan
- [ ] Invoice is generated on subscription
- [ ] Payment can be recorded against invoice
- [ ] All 14 API endpoints return correct status codes
- [ ] Frontend can consume all APIs

---

## 8. Deliverables

| Item | Description |
|------|-------------|
| **schema.prisma** | 8 tables with proper relations |
| **Express Server** | With JWT middleware and CORS |
| **14 API Routes** | Auth, CRUD for all entities, Payments |
| **Folder Structure** | `/controllers`, `/routes`, `/middleware`, `/config` |
