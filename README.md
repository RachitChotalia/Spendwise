# 💰 SpendWise — Personal Wealth Manager

A full-stack personal finance application built with **Java 21**, **Spring Boot**, **React**, **PostgreSQL**, and **Redis**. Features a **double-entry ledger** for strict financial consistency, a high-density dashboard, and production-grade concurrency handling.

---

## ✨ Features

- **Double-Entry Bookkeeping** — Every transaction creates balanced debit/credit entries in PostgreSQL, ensuring strict financial consistency and full audit readiness.
- **Immutable Ledger** — Journal entries cannot be modified or deleted. Corrections are made via reversing entries, maintaining a complete audit trail.
- **High-Density Dashboard** — Rich React dashboard with KPI cards, spending trends, category breakdowns, and income vs. expense charts.
- **Redis Idempotency** — Atomic Lua-script-based idempotency keys prevent duplicate transactions under high concurrency.
- **Java Virtual Threads** — Leverages Project Loom for high-throughput request handling without thread pool exhaustion.
- **INR Localization** — Full Indian Rupee formatting with proper grouping (₹1,00,00,000) on both backend (ICU4J) and frontend (Intl.NumberFormat).
- **Optimized Persistence** — Fixed-size HikariCP connection pool (`20`), `open-in-view: false`, batched `findAllById` account lookups, and Hibernate batch inserts with PostgreSQL `reWriteBatchedInserts=true` (sustaining ~950–1,080 tx/s at ~27–31 ms avg latency locally).

---

## 🏗️ Architecture

```
┌──────────────┐     ┌──────────────────┐     ┌──────────────┐
│   React UI   │────▶│  Spring Boot API  │────▶│  PostgreSQL  │
│  (Vite Dev)  │     │  (Virtual Threads)│     │  (Ledger DB) │
└──────────────┘     └────────┬─────────┘     └──────────────┘
                              │
                     ┌────────▼─────────┐
                     │      Redis       │
                     │ (Idempotency Keys)│
                     └──────────────────┘
```

---

## 🛠️ Tech Stack

| Layer        | Technology                                    |
|------------- |-----------------------------------------------|
| Backend      | Java 21, Spring Boot 3.2+, Spring Security    |
| Frontend     | React 19, JavaScript, Vite, shadcn/ui         |
| Database     | PostgreSQL 16, Flyway Migrations              |
| Cache        | Redis 7 (Idempotency Keys)                    |
| Charts       | Recharts                                      |
| Tables       | TanStack Table                                |
| State Mgmt   | TanStack Query (server) + Zustand (client)   |
| Auth         | JWT (HttpOnly cookies)                        |
| Build        | Maven + Vite                                  |

---

## 🚀 Getting Started

### Prerequisites

- **Java 21+** (for virtual threads)
- **Node.js 18+** and npm
- **Docker** and Docker Compose (for PostgreSQL & Redis)

### 1. Clone & Setup

```bash
git clone <repo-url>
cd Spendwise
cp .env.example .env
```

### 2. Start Infrastructure

```bash
docker compose up -d
```

This starts PostgreSQL 16 and Redis 7 with persistent volumes.

### 3. Start Backend

```bash
cd backend
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
```

Flyway will automatically run all migrations on first startup.

### 4. Start Frontend

```bash
cd frontend
npm install
npm run dev
```

The Vite dev server starts at `http://localhost:5173` and proxies API calls to the backend at `http://localhost:8081`.

### 5. Open the App

Navigate to **http://localhost:5173** in your browser.

---

## 📊 Database Schema (Double-Entry Ledger)

```
users ──┬── accounts (chart of accounts: ASSET, LIABILITY, EQUITY, REVENUE, EXPENSE)
        ├── journal_entries (transaction headers, immutable)
        │       └── journal_lines (debit/credit postings, SUM must = 0)
        ├── categories (income/expense categories)
        └── audit_log (full audit trail)
```

**Key Constraints:**
- `SUM(journal_lines.amount) = 0` per entry (enforced by deferred trigger)
- `journal_lines.amount ≠ 0` (CHECK constraint)
- No UPDATE/DELETE on ledger tables (enforced by triggers)
- `idempotency_key` UNIQUE on journal_entries

---

## 📁 Project Structure

```
Spendwise/
├── backend/              # Spring Boot (Java 21, Maven)
│   ├── src/main/java/    # Application code
│   ├── src/main/resources/
│   │   ├── db/migration/ # Flyway SQL migrations
│   │   └── scripts/      # Redis Lua scripts
│   └── pom.xml
├── frontend/             # React (Vite, JavaScript)
│   ├── src/
│   │   ├── components/   # UI components
│   │   ├── features/     # Feature modules (dashboard, transactions, etc.)
│   │   ├── hooks/        # Custom hooks (TanStack Query)
│   │   ├── lib/          # API client, utilities
│   │   └── stores/       # Zustand stores
│   └── package.json
├── docker-compose.yml    # PostgreSQL + Redis
└── README.md
```

---

## 🧪 Testing

```bash
# Backend tests
cd backend && ./mvnw test

# Frontend tests
cd frontend && npm test
```

---

## 📝 License

MIT
