import time
import logging

from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import Response, JSONResponse

from app.db.redis import redis_client

logger = logging.getLogger(__name__)

RATE_LIMIT_REQUESTS = 100  # max requests per window
RATE_LIMIT_WINDOW = 60  # seconds


class RequestLoggingMiddleware(BaseHTTPMiddleware):
    """Log every request with method, path, status, and duration."""

    async def dispatch(self, request: Request, call_next):
        start = time.perf_counter()
        response = await call_next(request)
        duration_ms = (time.perf_counter() - start) * 1000
        logger.info(
            f"{request.method} {request.url.path} → {response.status_code} "
            f"({duration_ms:.0f}ms)"
        )
        return response


class RateLimitMiddleware(BaseHTTPMiddleware):
    """Per-IP rate limiting using Redis sliding window counters."""

    async def dispatch(self, request: Request, call_next):
        # Skip rate limiting for WebSocket upgrades and health checks
        if request.url.path in ("/ws/approvals", "/health"):
            return await call_next(request)

        client_ip = request.client.host if request.client else "unknown"
        key = f"ratelimit:{client_ip}"

        try:
            current = await redis_client.incr(key)
            if current == 1:
                await redis_client.expire(key, RATE_LIMIT_WINDOW)

            if current > RATE_LIMIT_REQUESTS:
                return JSONResponse(
                    status_code=429,
                    content={"detail": "Too many requests. Try again later."},
                )
        except Exception:
            # If Redis is down, allow the request through
            logger.warning("Rate limiter unavailable, allowing request")

        response = await call_next(request)
        return response
