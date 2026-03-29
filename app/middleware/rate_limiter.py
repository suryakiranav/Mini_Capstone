import time
from collections import defaultdict
from fastapi import Request, HTTPException


class InMemoryRateLimiter:

    def __init__(self, max_requests: int = 100, window_seconds: int = 60):
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self._store: dict = defaultdict(list)

    def is_allowed(self, client_ip: str) -> bool:
        now = time.time()
        window_start = now - self.window_seconds
        self._store[client_ip] = [
            ts for ts in self._store[client_ip] if ts > window_start
        ]
        if len(self._store[client_ip]) >= self.max_requests:
            return False
        self._store[client_ip].append(now)
        return True


_limiter = InMemoryRateLimiter(max_requests=100, window_seconds=60)


async def rate_limit_middleware(request: Request, call_next):
    client_ip = request.client.host if request.client else "unknown"
    if not _limiter.is_allowed(client_ip):
        raise HTTPException(status_code=429, detail="Too many requests. Please slow down.")
    return await call_next(request)
