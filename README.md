# TRIVANA — Travel. Stay. Celebrate.

**One Platform. Endless Experiences.**

TRIVANA is a full-stack travel, hospitality, event management, and AI-powered lifestyle booking platform combining curated stays, domestic & international trip planning, transportation, an 8-step private party planner, same-day **Party Now**, **TRIVA AI** (English, Hindi & Hinglish), group trips with voting & expense splitting, unified checkout, and role-based dashboards (Customer, Property Owner, Event Vendor, Admin).

---

## Local URLs (When Running)
- **Website:** http://localhost:3000
- **Admin Dashboard:** http://localhost:3000/admin
- **Partner Portal:** http://localhost:3000/partner/dashboard
- **Vendor Portal:** http://localhost:3000/vendor/dashboard
- **Backend API Docs (Swagger / OpenAPI):** http://localhost:8000/docs
- **Health Check:** http://localhost:8000/health

---

## Development Demo Accounts (Dev Only — Disabled in Production)

| Role | Email | Password |
| :--- | :--- | :--- |
| **Customer** | `customer@trivana.demo` | `Trivana@123` |
| **Property Owner (Partner)** | `partner@trivana.demo` | `Trivana@123` |
| **Event Vendor** | `vendor@trivana.demo` | `Trivana@123` |
| **Admin** | `admin@trivana.demo` | `Admin@123` |

- **Mobile OTP (Demo Mode):** Any phone number with OTP `123456`
- **Google OAuth (Demo Mode):** One-click demo adapter on `/login`

---

## Quick Start (Zero-Config Local Mode)

TRIVANA runs locally **without** paid API keys, Docker, or local PostgreSQL/Redis — falling back automatically to SQLite + in-memory TTL locks/cache, sandbox payment gateways, seeded inventory, and the deterministic `TRIVA AI` engine.

### 1. Backend (FastAPI)
```powershell
cd backend
.\.venv\Scripts\python.exe -m app.db.init_db
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

### 2. Frontend (Next.js App Router)
```powershell
cd frontend
npm install
npm run dev
```

### 3. Docker Compose (PostgreSQL + PostGIS + Redis)
```bash
docker compose up --build
```

---

## Seeded Development Database
- **50 Destinations** (30 domestic India + 20 international with official visa reference links)
- **180 Properties** (100 hotels, 50 villas, 30 resorts)
- **30 Party Venues** & **8 Ready Party Packages** & **16 Customizable Services**
- **30 Event Vendors** (DJs, photographers, videographers, decorators, caterers, singers, etc.)
- **50 Travel Packages** (friends, couple, family, honeymoon, adventure, luxury, student, corporate)
- **40 Adventure Activities & Experiences**
- **Transportation Inventory** (Flights, Trains, Buses, Cabs)
- **Demo Coupons:** `TRIVANA15`, `PARTY20`, `FLYINTL`, `STUDENT10`, `WEEKEND1000`, `BANKHDFC`
- **Sample Bookings, Reviews & Group Trips** (all clearly labeled as sample/demo data)

---

## Automated Tests

```powershell
# Backend Pytest suite
cd backend
.\.venv\Scripts\python.exe -m pytest -v

# Frontend production build & type check
cd frontend
npm run build
```

---

## Documentation
- [Architecture Overview](docs/architecture.md)
- [External API Integrations](docs/api-integration.md)
- [Booking & Payment Lifecycle](docs/booking-workflow.md)
- [Database Schema](docs/database-schema.md)
- [Deployment Guide](docs/deployment.md)

---

## External Integrations Requiring Live Credentials for Production
See [docs/api-integration.md](docs/api-integration.md) for `.env` keys to connect:
- Razorpay / Stripe live merchant accounts & webhooks
- Google OAuth Client ID/Secret
- Gemini API or OpenAI-compatible API key
- Authorized Flight/Hotel/Train/Bus supplier APIs
- Google Maps / Mapbox, Live Weather & FX rates
- Cloudinary / AWS S3 media storage
- SMTP Email, SMS OTP & WhatsApp Business API
