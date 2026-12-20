# External API Integration Guide

All external integrations are abstracted in `backend/app/providers/adapters.py` and configured via `.env`.

| Integration | Env Vars | Local Demo Fallback |
| :--- | :--- | :--- |
| **Razorpay** | `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | `razorpay_sandbox` order/payment simulator |
| **Stripe** | `STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET` | `stripe_sandbox` simulator |
| **AI (Gemini)** | `AI_PROVIDER=gemini`, `GEMINI_API_KEY`, `GEMINI_MODEL` | Deterministic inventory-backed planner |
| **AI (OpenAI-compat)** | `AI_PROVIDER=openai`, `OPENAI_API_KEY`, `OPENAI_BASE_URL`, `OPENAI_MODEL` | Deterministic inventory-backed planner |
| **Google OAuth** | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | `/api/v1/auth/google/demo` |
| **SMS OTP** | `OTP_PROVIDER` | Demo OTP `123456` |
| **Currency FX** | `FX_API_KEY` | Built-in reference INR conversion rates |
| **Maps** | `MAPS_PROVIDER`, `GOOGLE_MAPS_API_KEY` / `MAPBOX_ACCESS_TOKEN` | Coordinate map pin panel |
| **Weather** | `WEATHER_API_KEY` | Seasonal destination estimate |
| **Storage** | `CLOUDINARY_URL` or `AWS_S3_BUCKET` | Curated remote imagery + SVG fallback |
| **Email / WhatsApp** | `SMTP_HOST`, `SMTP_USER`, `SMTP_PASSWORD`, `WHATSAPP_API_TOKEN` | Console / DB notification records |
| **Travel Inventory** | Authorized GDS/airline/hotel/rail partner APIs | Seeded demo database inventory |
