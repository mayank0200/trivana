# Deployment Guide

## Production Stack
- **Frontend:** Vercel or Docker (`frontend/Dockerfile`) connected to `NEXT_PUBLIC_API_URL`.
- **Backend:** Containerized FastAPI (`backend/Dockerfile`) running behind Gunicorn/Uvicorn.
- **Database:** Managed PostgreSQL 16 with PostGIS extension (`postgis/postgis:16-3.4`).
- **Cache & Holds:** Managed Redis 7 (`REDIS_URL`).

## Production Checklist
1. Set `ENVIRONMENT=production` and `DEMO_MODE=false` (automatically disables demo login accounts).
2. Generate a strong `SECRET_KEY` (`openssl rand -hex 32`).
3. Set `COOKIE_SECURE=true` and strict `CORS_ORIGINS`.
4. Configure live `RAZORPAY_*` / `STRIPE_*` keys and webhook signing secrets.
5. Configure automated daily PostgreSQL backups (`pg_dump`) and point-in-time recovery.
6. Connect live `GEMINI_API_KEY` or `OPENAI_API_KEY` if AI LLM mode is desired.
