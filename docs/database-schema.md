# Database Schema Summary

All monetary values are stored in **integer minor units** (e.g. paise for INR, cents for USD) alongside ISO currency codes (`INR`).

## Identity & Access (`app/models/identity.py`)
- `roles`, `permissions`, `users`, `user_sessions`, `user_preferences`, `partners`, `vendor_profiles`, `verification_documents`, `audit_logs`

## Catalog & Discovery (`app/models/catalog.py`)
- `destinations`, `properties`, `property_images`, `property_amenities`, `rooms`, `room_inventory`, `availability`, `pricing_rules`, `travel_packages`, `package_services`, `itineraries`, `itinerary_days`, `activities`, `transportation`

## Parties & Vendors (`app/models/party.py`)
- `event_venues`, `event_services`, `party_packages`, `party_customizations`, `quotations`

## Bookings & Ledger (`app/models/booking.py`)
- `bookings`, `booking_items`, `booking_guests`, `inventory_holds`, `payments`, `payment_splits`, `refunds`, `invoices`, `commissions`, `payouts`

## Social, Groups, Growth & AI (`app/models/social.py`)
- `wishlists`, `reviews`, `groups`, `group_members`, `group_messages`, `group_polls`, `group_votes`, `expenses`, `coupons`, `offers`, `referrals`, `loyalty_transactions`, `notifications`, `support_tickets`, `ai_conversations`, `ai_messages`

## Migrations
Run Alembic from `backend/` when targeting PostgreSQL:
```bash
alembic revision --autogenerate -m "initial"
alembic upgrade head
```
