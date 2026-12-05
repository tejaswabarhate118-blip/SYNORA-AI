# SYNORA AI 🇮🇳
> **Spend Smart. Save More. Live Better.**

SYNORA AI is an AI-powered personal finance manager designed specifically for Indian users, transactions, and banking ecosystems. Built from the ground up to track expenses in INR (₹), forecast monthly budgets, detect recurring subscriptions, simulate purchases, and deliver proactive financial intelligence while strictly complying with India's Digital Personal Data Protection (DPDP) Act 2023.

---

## 🎨 Design System

SYNORA AI features a clean, trustworthy card-based fintech interface:

| Role | Color Name | Hex Code | Usage |
| :--- | :--- | :--- | :--- |
| **Primary** | Primary Green | `#A7F432` | Key CTA buttons, active navigation, success badges, highlights |
| **Dark Base** | Dark Green/Black | `#0F1F16` | Sidebar, footer, navigation bar, dark theme background |
| **Card Dark** | Deep Card Dark | `#162C20` | Rounded cards, containers, elevation |
| **Light Base** | Light Mint | `#EAF3E7` | Light theme background, pill containers |
| **Accent** | Blue Accent | `#33B8F7` | Visual charts, progress indicators, info links |

Typography:
- Clear, readable sans-serif typography using **Plus Jakarta Sans** (never Inter as default).
- Solid colors instead of gradients.
- INR (₹) notation formatted with standard Indian numbering (`₹1,25,000`, `₹60,000`, `₹3,400`).

---

## 🚀 Tech Stack

### Frontend
- **Framework:** React 18 with Vite + TypeScript
- **Styling:** Tailwind CSS with custom fintech palette (Plus Jakarta Sans default font)
- **Routing:** React Router v6 (15 dedicated pages including custom 404 page)
- **Data Visualizations:** Recharts (Expense Breakdown Donut, Income vs Expense Bar Chart, Monthly Spending Trajectory Line Chart)
- **Modals & Accessibility:** Keyboard navigation (`Ctrl/Cmd + K` Command Palette), visible focus rings, ARIA labels

### Backend
- **Framework:** Python FastAPI
- **Database & ORM:** PostgreSQL (production Docker) & SQLite (zero-config local dev) via SQLAlchemy
- **Authentication:** Stateless JWT tokens (`python-jose`) with bcrypt password hashing
- **Schemas:** Pydantic v2 data validation and sanitization
- **Rate Limiting:** Sliding-window IP rate limiter on sensitive endpoints (auth, chatbot, statement upload, reports)
- **Security Headers:** CSP, HSTS, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy

### Machine Learning & Analytics
- **Categorization:** Scikit-Learn TF-IDF Vectorizer + Logistic Regression model trained on Indian merchants (Swiggy, Zomato, Blinkit, D-Mart, BESCOM, IRCTC, Apollo Pharmacy, Uber, Ola)
- **Spending Forecasts:** Linear regression slope and weighted moving averages over 6 months of historical transactions
- **Chatbot Assistant:** Private function calling over authenticated user records with rule-based zero-PII fallback

---

## 📂 Project Structure

```text
SYNORA AI/
├── backend/
│   ├── app/
│   │   ├── routers/
│   │   │   ├── __init__.py
│   │   │   ├── auth.py
│   │   │   ├── transactions.py
│   │   │   ├── categories.py
│   │   │   ├── upload.py
│   │   │   ├── budgets.py
│   │   │   ├── goals.py
│   │   │   ├── predictions.py
│   │   │   ├── insights.py
│   │   │   ├── chatbot.py
│   │   │   ├── reports.py
│   │   │   ├── analytics.py
│   │   │   ├── subscriptions.py
│   │   │   ├── notifications.py
│   │   │   ├── profile.py
│   │   │   ├── privacy.py
│   │   │   ├── data_export.py
│   │   │   └── account_delete.py
│   │   ├── models/
│   │   │   ├── user.py
│   │   │   ├── transaction.py
│   │   │   ├── budget.py
│   │   │   ├── goal.py
│   │   │   ├── subscription.py
│   │   │   └── notification.py
│   │   ├── schemas/
│   │   │   ├── user.py
│   │   │   ├── transaction.py
│   │   │   ├── budget.py
│   │   │   └── subscription.py
│   │   ├── services/
│   │   │   ├── chatbot_service.py
│   │   │   ├── health_score.py
│   │   │   ├── report_generator.py
│   │   │   ├── statement_parser.py
│   │   │   └── subscription_detector.py
│   │   ├── ml/
│   │   │   ├── categorizer.py
│   │   │   └── predictor.py
│   │   ├── core/
│   │   │   ├── config.py
│   │   │   ├── security.py
│   │   │   ├── middleware.py
│   │   │   └── webhook_security.py
│   │   └── db/
│   │       └── session.py
│   ├── tests/
│   │   └── test_api.py
│   ├── scripts/
│   │   ├── train_model.py
│   │   └── seed_demo.py
│   ├── data/
│   │   └── category_model.joblib
│   ├── rls_policies.sql
│   ├── Dockerfile
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   ├── Footer.tsx
│   │   │   ├── CommandPalette.tsx
│   │   │   ├── AffordabilityModal.tsx
│   │   │   ├── SplitBillModal.tsx
│   │   │   ├── CookieConsent.tsx
│   │   │   ├── BackToTop.tsx
│   │   │   ├── Breadcrumbs.tsx
│   │   │   ├── SkeletonCard.tsx
│   │   │   └── ErrorBoundary.tsx
│   │   ├── pages/
│   │   │   ├── LandingPage.tsx          (1. Landing page)
│   │   │   ├── LoginPage.tsx            (2. Login)
│   │   │   ├── SignupPage.tsx           (2. Signup with CAPTCHA)
│   │   │   ├── DashboardPage.tsx        (3. Dashboard with 13 core components)
│   │   │   ├── ExpenseTrackerPage.tsx   (4. Expense tracker)
│   │   │   ├── TransactionsPage.tsx     (5. Transaction history)
│   │   │   ├── AIInsightsPage.tsx       (6. AI insights & savings tips)
│   │   │   ├── PredictionsPage.tsx      (7. Monthly spending prediction)
│   │   │   ├── BudgetsPage.tsx          (8. Budget planner)
│   │   │   ├── GoalsPage.tsx            (9. Savings goals)
│   │   │   ├── ChatbotPage.tsx          (10. AI finance chatbot)
│   │   │   ├── ReportsPage.tsx          (11. Financial reports PDF/CSV)
│   │   │   ├── ProfilePage.tsx          (12. Profile and settings)
│   │   │   ├── LegalPages.tsx           (13. Privacy policy & 14. Terms)
│   │   │   └── NotFoundPage.tsx         (15. Custom 404 page)
│   │   ├── context/
│   │   │   ├── AuthContext.tsx
│   │   │   ├── ThemeContext.tsx
│   │   │   ├── LanguageContext.tsx
│   │   │   └── ToastContext.tsx
│   │   ├── services/
│   │   │   └── api.ts
│   │   ├── types/
│   │   │   └── index.ts
│   │   └── utils/
│   │       └── formatters.ts
│   ├── Dockerfile
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.ts
│
├── seed_data.py                         (Root 6-month Indian sample seeder)
├── docker-compose.yml                   (Multi-container stack: DB, Backend, Frontend)
├── .env.example                         (Safe placeholders only)
└── README.md
```

---

## ⚡ Quick Start Guide

### 1. Prerequisites
- Python 3.10+
- Node.js 18+ and npm
- (Optional) Docker and Docker Compose

### 2. Backend Setup
```bash
# Navigate to backend directory
cd backend

# Activate virtual environment
source ../venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Train or refresh the ML category classifier
python scripts/train_model.py

# Run FastAPI backend server
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
API docs available at: `http://localhost:8000/docs` (development mode only).

### 3. Seed Realistic 6-Month Indian Demo Data
From the project root:
```bash
python seed_data.py
```
This seeds 316 realistic Indian transactions covering dining, groceries, transport, utilities, health, payroll (`₹1,25,000/mo`), budgets, and multi-tier savings goals.

### 4. Frontend Setup
```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start Vite development server
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## 🔑 Demo Account Credentials

- **Email:** `demo@synora.ai`
- **Password:** `Password123!`
- **User:** Aarav Sharma
- **Monthly Net Salary:** ₹1,25,000

You can also click the **"Try 6-Month Demo"** button on the Landing Page or Login page for instant one-click login.

---

## 🛡️ 03/19 FIXED Security Checklist

The following security controls have been implemented, verified, and unit-tested:

- [x] **03/19 FIXED: JWT Authentication on Every Protected API Endpoint** - Scoped tokens with expiration and Bearer verification via `app.api.deps.get_current_user`.
- [x] **03/19 FIXED: Enforce Per-User Data Isolation in Every DB Query** - Prevent IDOR vulnerabilities by filtering every transactional record and query by authenticated `user_id`.
- [x] **03/19 FIXED: Zero Trust on Frontend-Provided Identifiers** - User IDs, ownership flags, totals, and role permissions from client payloads are discarded in favor of verified session context.
- [x] **03/19 FIXED: Parameterized SQLAlchemy Queries** - Complete mitigation against SQL injection via ORM parameter binding.
- [x] **03/19 FIXED: Pydantic v2 Input Validation and Sanitization** - Strict schema boundaries on all input fields with numeric constraints and type enforcement.
- [x] **03/19 FIXED: bcrypt Password Hashing** - Secure salted hashing via `bcrypt.gensalt()` and `bcrypt.hashpw()`.
- [x] **03/19 FIXED: Sliding-Window Rate Limiting** - Applied to `/auth/login`, `/auth/register`, `/chatbot`, `/upload`, and `/reports` with HTTP 429 backoff.
- [x] **03/19 FIXED: Locked-Down CORS Configuration** - Strict approved origins list only; wildcard `*` is never combined with credentials.
- [x] **03/19 FIXED: Comprehensive Security Headers** - Content-Security-Policy (CSP), Strict-Transport-Security (HSTS), X-Content-Type-Options: nosniff, X-Frame-Options: DENY, Referrer-Policy, and Permissions-Policy enabled.
- [x] **03/19 FIXED: TrustedHostMiddleware** - Configured with exact approved hostnames (`ALLOWED_HOSTS`).
- [x] **03/19 FIXED: Disable Public API Docs & Debug Mode in Production** - Interactive `/docs`, `/redoc`, and OpenAPI JSON are automatically disabled when `ENVIRONMENT=production`.
- [x] **03/19 FIXED: Bank Statement File Security** - Validates file extension (.csv, .xlsx, .xls), MIME type, 10MB size limit, and rejects executable binary signatures (ELF, MZ).
- [x] **03/19 FIXED: Private In-Memory Statement Processing** - Bank statement buffers are parsed entirely in memory via `io.BytesIO` and never written to publicly accessible directories.
- [x] **03/19 FIXED: PostgreSQL Row-Level Security (RLS) Policies** - Established in `backend/rls_policies.sql` for database-level tenant isolation.
- [x] **03/19 FIXED: Server-Side Authorization for Admin Operations** - Enforced by `get_current_admin_user` with automatic 403 Forbidden on privilege escalation attempts.
- [x] **03/19 FIXED: Administrator Action Audit Logging** - Dedicated logger `synora.admin_audit` records all administrative operations.
- [x] **03/19 FIXED: Webhook Signature Verification** - HMAC-SHA256 constant-time verification implemented in `app.core.webhook_security.py`.
- [x] **03/19 FIXED: Bot Prevention Verification Challenge** - Interactive security challenge integrated on public signup and contact support forms.
- [x] **03/19 FIXED: Custom 404 Not Found Page** - Built with dedicated routing to replace plain redirects.

---

## 🌐 Custom Domain & Production Deployment Guidance

### 1. Environment Variables Configuration
Ensure production `.env` contains strong, unique values:

```bash
PROJECT_NAME="SYNORA AI"
VERSION="1.0.0"
ENVIRONMENT="production"
DEBUG="false"

# Generate 64-character key: openssl rand -hex 32
SECRET_KEY="c82f91a27e49e29a738910be4328f...your_production_secret"
ALGORITHM="HS256"
ACCESS_TOKEN_EXPIRE_MINUTES=10080

# Production PostgreSQL Connection
DATABASE_URL="postgresql://synora_user:your_secure_db_password@db:5432/synora_db"

# Exact Allowed Hosts & CORS Origins
ALLOWED_HOSTS="synora.ai,app.synora.ai,api.synora.ai"
BACKEND_CORS_ORIGINS="https://synora.ai,https://app.synora.ai"

# Frontend API URL
VITE_API_BASE_URL="https://api.synora.ai/api/v1"
```

### 2. HTTPS-Ready Nginx Reverse Proxy Configuration
Place this configuration in `/etc/nginx/sites-available/synora.ai`:

```nginx
# Redirect HTTP to HTTPS
server {
    listen 80;
    server_name synora.ai app.synora.ai api.synora.ai;
    return 301 https://$host$request_uri;
}

# Web App Frontend
server {
    listen 443 ssl http2;
    server_name synora.ai app.synora.ai;

    ssl_certificate /etc/letsencrypt/live/synora.ai/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/synora.ai/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    location / {
        proxy_pass http://127.0.0.1:5173;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

# API Backend
server {
    listen 443 ssl http2;
    server_name api.synora.ai;

    ssl_certificate /etc/letsencrypt/live/synora.ai/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/synora.ai/privkey.pem;

    client_max_body_size 12M;

    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### 3. Production Deployment Checklist
1. **Dependency Audit:**
   ```bash
   cd backend && pip-audit
   cd ../frontend && npm audit
   ```
2. **Claude Security Review Step:**
   - Execute an automated Claude security audit against all authentication routers, statement parsers, and database isolation policies before releasing artifacts to production.
3. **Database RLS Policy Activation:**
   ```bash
   psql -U synora_user -d synora_db -f backend/rls_policies.sql
   ```
4. **Launch Multi-Container Stack:**
   ```bash
   docker-compose up --build -d
   ```

---

## 📄 License & Compliance

SYNORA AI is distributed under the MIT License. Designed and maintained in strict compliance with the **Digital Personal Data Protection (DPDP) Act 2023** of the Republic of India.
