from __future__ import annotations

import asyncio
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select

from app.config import settings
from app.db.database import engine, Base, async_session
from app.db.redis import redis_client
from app.models import *  # noqa: F401,F403 — ensure all models are registered
from app.models.approval import ApprovalRequest, RequestStatus
from app.routers import auth, approval, family
from app.services.approval_engine import handle_timeout
from app.websocket.hub import websocket_router

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


async def _timeout_worker():
    """Background task that checks for expired approval requests."""
    while True:
        try:
            async with async_session() as db:
                from datetime import datetime, timezone
                now = datetime.now(timezone.utc)
                result = await db.execute(
                    select(ApprovalRequest.id).where(
                        ApprovalRequest.status == RequestStatus.PENDING,
                        ApprovalRequest.timeout_at <= now,
                    )
                )
                expired_ids = [row[0] for row in result.all()]
                for req_id in expired_ids:
                    await handle_timeout(db, req_id)
        except Exception:
            logger.exception("Timeout worker error")
        await asyncio.sleep(10)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    logger.info("Database tables created")

    # Start background timeout worker
    timeout_task = asyncio.create_task(_timeout_worker())

    yield

    # Shutdown
    timeout_task.cancel()
    await redis_client.close()
    await engine.dispose()


app = FastAPI(
    title="Family Spending Guardian",
    version="1.0.0",
    lifespan=lifespan,
)

from app.middleware import RequestLoggingMiddleware, RateLimitMiddleware

# Middleware stack (executed bottom-to-top: rate limit → CORS → logging)
app.add_middleware(RequestLoggingMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.add_middleware(RateLimitMiddleware)

# Routers
app.include_router(auth.router, prefix="/api/auth", tags=["Auth"])
app.include_router(approval.router, prefix="/api/approval", tags=["Approval"])
app.include_router(family.router, prefix="/api/family", tags=["Family"])
app.include_router(websocket_router)


@app.get("/health")
async def health():
    return {"status": "ok"}
