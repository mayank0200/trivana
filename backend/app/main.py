from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.routes import ai, auth, bookings, catalog, dashboards, groups, parties
from app.core.cache import cache
from app.core.config import settings
from app.db.init_db import init_db


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db()
    yield


app = FastAPI(
    title="TRIVANA API",
    description="Full-stack Travel, Hospitality, Celebration & AI Trip Planning API. Travel. Stay. Celebrate.",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_origin_regex=r"https://.*\.vercel\.app" if settings.DEMO_MODE else None,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def security_and_rate_limit_middleware(request: Request, call_next):
    # Lightweight sliding-window rate limiter on mutating API routes
    if request.method in ("POST", "PUT", "PATCH", "DELETE") and request.url.path.startswith("/api/"):
        client_ip = request.client.host if request.client else "unknown"
        bucket = f"rl:{client_ip}:{request.url.path[:32]}"
        count = cache.incr_window(bucket, window_seconds=60)
        if count > 180:
            return JSONResponse(status_code=429, content={"detail": "Rate limit exceeded. Please retry shortly."})

    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    return response


prefix = settings.API_V1_PREFIX
app.include_router(auth.router, prefix=prefix)
app.include_router(catalog.router, prefix=prefix)
app.include_router(parties.router, prefix=prefix)
app.include_router(ai.router, prefix=prefix)
app.include_router(groups.router, prefix=prefix)
app.include_router(bookings.router, prefix=prefix)
app.include_router(dashboards.router, prefix=prefix)


@app.get("/")
def root():
    return {
        "brand": "TRIVANA",
        "tagline": "Travel. Stay. Celebrate.",
        "docs": "/docs",
        "health": "/health",
        "demo_mode": settings.DEMO_MODE,
    }


@app.get("/health")
def health():
    return {
        "status": "ok",
        "environment": settings.ENVIRONMENT,
        "demo_mode": settings.DEMO_MODE,
        "cache_backend": cache.backend_name,
    }
