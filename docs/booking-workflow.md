# Booking & Payment Lifecycle

1. **Search & Discovery** → Filter stays, packages, transport, activities, or party venues.
2. **Availability Check** → `GET /api/v1/properties/{id}/availability` checks guest capacity, owner-blocked dates, and active holds.
3. **Temporary Hold** → `POST /api/v1/bookings/holds` acquires a short-lived lock (Redis in production, thread-safe in-memory locally) and creates a 15-minute `inventory_holds` record.
4. **Booking Creation** → `POST /api/v1/bookings` validates all prices and coupons server-side, creates `bookings`, `booking_items`, `booking_guests`, and optional `payment_splits`.
5. **Idempotent Payment** → `POST /api/v1/bookings/{id}/pay` rejects duplicate `idempotency_key` replays without double charging, records `payments`, generates `invoices` and `commissions`, awards `loyalty_transactions`, and sends confirmation notification.
6. **Cancellation & Refund** → `POST /api/v1/bookings/{id}/cancel` computes refund (demo policy: 100% if ≥2 days before check-in, else 75%), inserts a `refunds` record, updates status to `refund_pending`, and logs to `audit_logs`. Admins process refunds via `/admin/payments`.

## Booking Statuses
`draft` → `pending_availability` → `held` → `pending_payment` → `partially_paid` → `paid` → `pending_supplier_confirmation` → `confirmed` → `completed` | `cancelled` | `refund_pending` | `refunded` | `failed` | `expired`.
