# TRIVANA Architecture

TRIVANA uses a clean monorepo separating the Next.js App Router frontend, the FastAPI backend API, PostgreSQL/PostGIS + Redis production infrastructure (with SQLite + in-memory fallbacks for zero-config local dev), and deployment manifests.

```
TRIVANA
 ├── Travel Booking      (Domestic & International | Flights, Trains, Buses & Cabs)
 ├── Stay Booking        (Hotels & Resorts | Private Villas & Farmhouses)
 ├── Party Management    (Venues & Vendors | 8-Step Wizard | Instant Party Now)
 └── AI Planner          (TRIVA AI EN/HI/Hinglish | Personalized Itinerary | Budget Optimization)
            │
            ▼
     Unified Checkout    (Server-side pricing, coupons, 15-min holds, split payment links)
            │
            ▼
  Payment & Confirmation (Sandbox Razorpay/Stripe, idempotency, invoice, refunds, audit log)
```

## Key Architectural Guarantees
- **Server-Side Authoritative Pricing:** Client sends item IDs, nights, and guest counts; the backend recalculates totals, discounts, and GST directly from the database.
- **Role-Based Access Control:** Every protected endpoint validates session cookie or Bearer JWT + `UserSession` revocation record + explicit role permissions (`customer`, `partner`, `vendor`, `admin`).
- **Replaceable Provider Adapters:** `backend/app/providers/adapters.py` isolates payments, FX, weather, notifications, and LLM providers behind simple interfaces.
- **Zero Raw Card Storage:** Payment gateways are called through order/payment-ID abstractions only.
