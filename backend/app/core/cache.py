from __future__ import annotations

import threading
import time
from typing import Any, Dict, Optional

from app.core.config import settings


class MemoryCache:
    """Thread-safe in-memory TTL cache & lock store used when Redis is not configured."""

    def __init__(self) -> None:
        self._store: Dict[str, tuple[Any, float]] = {}
        self._locks: Dict[str, float] = {}
        self._mu = threading.Lock()

    def get(self, key: str) -> Optional[Any]:
        with self._mu:
            item = self._store.get(key)
            if not item:
                return None
            value, exp = item
            if exp and time.time() > exp:
                del self._store[key]
                return None
            return value

    def set(self, key: str, value: Any, ttl_seconds: int = 300) -> None:
        with self._mu:
            exp = time.time() + ttl_seconds if ttl_seconds > 0 else 0
            self._store[key] = (value, exp)

    def delete(self, key: str) -> None:
        with self._mu:
            self._store.pop(key, None)

    def acquire_lock(self, key: str, ttl_seconds: int = 30) -> bool:
        now = time.time()
        with self._mu:
            exp = self._locks.get(key, 0)
            if exp > now:
                return False
            self._locks[key] = now + ttl_seconds
            return True

    def release_lock(self, key: str) -> None:
        with self._mu:
            self._locks.pop(key, None)

    def incr_window(self, key: str, window_seconds: int = 60) -> int:
        now = time.time()
        with self._mu:
            item = self._store.get(key)
            if not item or now > item[1]:
                self._store[key] = (1, now + window_seconds)
                return 1
            count = int(item[0]) + 1
            self._store[key] = (count, item[1])
            return count


class CacheClient:
    """Unified cache/lock adapter supporting Redis in production and MemoryCache locally."""

    def __init__(self) -> None:
        self._mem = MemoryCache()
        self._redis = None
        if settings.REDIS_URL:
            try:
                import redis  # type: ignore

                client = redis.from_url(settings.REDIS_URL, decode_responses=True)
                client.ping()
                self._redis = client
            except Exception:
                self._redis = None

    @property
    def backend_name(self) -> str:
        return "redis" if self._redis else "memory"

    def get(self, key: str) -> Optional[str]:
        if self._redis:
            try:
                return self._redis.get(key)
            except Exception:
                pass
        val = self._mem.get(key)
        return str(val) if val is not None else None

    def set(self, key: str, value: str, ttl_seconds: int = 300) -> None:
        if self._redis:
            try:
                self._redis.set(key, value, ex=ttl_seconds)
                return
            except Exception:
                pass
        self._mem.set(key, value, ttl_seconds)

    def acquire_lock(self, key: str, ttl_seconds: int = 30) -> bool:
        if self._redis:
            try:
                return bool(self._redis.set(f"lock:{key}", "1", nx=True, ex=ttl_seconds))
            except Exception:
                pass
        return self._mem.acquire_lock(key, ttl_seconds)

    def release_lock(self, key: str) -> None:
        if self._redis:
            try:
                self._redis.delete(f"lock:{key}")
                return
            except Exception:
                pass
        self._mem.release_lock(key)

    def incr_window(self, key: str, window_seconds: int = 60) -> int:
        if self._redis:
            try:
                pipe = self._redis.pipeline()
                pipe.incr(key)
                pipe.expire(key, window_seconds)
                res = pipe.execute()
                return int(res[0])
            except Exception:
                pass
        return self._mem.incr_window(key, window_seconds)


cache = CacheClient()
