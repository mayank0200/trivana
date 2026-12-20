# Vercel Deployment Files & Guide — TRIVANA

This repository includes ready-to-use Vercel configuration files for both the **Next.js Frontend** and the **FastAPI Backend**.

## Included Vercel Files
- `vercel.json` — Root Vercel Next.js build config (delegates cleanly to `frontend/`)
- `package.json` — Root Next.js version marker (`next@15.5.31`) for Vercel framework detection
- `.vercelignore` — Excludes local venvs, caches, and SQLite DB files from Vercel uploads
- `frontend/vercel.json` — Frontend-only Vercel config with security headers
- `frontend/.vercelignore` — Frontend upload ignore rules
- `frontend/.env.example` — Environment variables template for Vercel frontend project
- `backend/vercel.json` — Optional standalone FastAPI deployment config on Vercel Python Runtime
- `backend/api/index.py` — Serverless FastAPI entrypoint (uses `/tmp/trivana.db` if no `DATABASE_URL` is provided)

## Option 1: Deploy Frontend (Recommended)
1. Import `https://github.com/mayank0200/trivana` in Vercel.
2. Add Environment Variables:
   - `NEXT_PUBLIC_API_URL` = your deployed backend URL (e.g. `https://trivana-api.vercel.app/api/v1`)
   - `NEXT_PUBLIC_DEMO_MODE` = `true`
   - `NEXT_PUBLIC_APP_URL` = your Vercel frontend URL
3. Click **Deploy**.

## Option 2: Deploy Backend Separately on Vercel
1. Import `https://github.com/mayank0200/trivana` as a **second** Vercel project.
2. Set **Root Directory** to `backend`.
3. Add Environment Variables (recommended: managed PostgreSQL `DATABASE_URL`, `SECRET_KEY`, `CORS_ORIGINS=https://your-frontend.vercel.app`, `DEMO_MODE=true`).
4. Click **Deploy** and paste its `/api/v1` URL into the frontend's `NEXT_PUBLIC_API_URL`.

> **Note:** On serverless runtimes like Vercel, SQLite inside `/tmp` is ephemeral (resets on cold starts). Use a managed PostgreSQL database (Supabase / Neon / Railway) for persistent data in production.
