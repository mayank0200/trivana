from __future__ import annotations

import os
import sys
from pathlib import Path

# Ensure backend root is on Python path for Vercel serverless runtime
ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

# Vercel's deployment filesystem is read-only except /tmp.
# If DATABASE_URL is not set to PostgreSQL, default SQLite path to /tmp/trivana.db.
if not os.environ.get("DATABASE_URL"):
    os.environ["DATABASE_URL"] = "sqlite:////tmp/trivana.db"

from app.db.init_db import init_db  # noqa: E402
from app.main import app  # noqa: E402, F401

# Ensure tables and demo seed exist even if serverless adapter skips lifespan hooks.
try:
    init_db()
except Exception:
    pass
