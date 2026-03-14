from __future__ import annotations

import asyncio
import logging
import uuid
from dataclasses import dataclass

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.device import Device
from app.models.approval import ApprovalRequest

logger = logging.getLogger(__name__)

MAX_RETRIES = 3
RETRY_BACKOFF_BASE = 2  # seconds


# ---------------------------------------------------------------------------
# Template renderer — consistent product card across FCM + WebSocket channels
# ---------------------------------------------------------------------------

@dataclass
class NotificationPayload:
    title: str
    body: str
    data: dict[str, str]


def render_approval_request_notification(request: ApprovalRequest) -> NotificationPayload:
    """Render a product card notification for a new approval request."""
    price_display = f"\u20b9{request.product_price:,.0f}"
    return NotificationPayload(
        title="Purchase Approval Needed",
        body=f"{request.product_name} — {price_display} on {request.platform.value.title()}",
        data={
            "request_id": str(request.id),
            "product_name": request.product_name,
            "product_price": str(request.product_price),
            "product_image_url": request.product_image_url or "",
            "product_url": request.product_url,
            "platform": request.platform.value,
            "type": "approval_request",
        },
    )


def render_approval_result_notification(request: ApprovalRequest) -> NotificationPayload:
    """Render a result notification for the shopper."""
    price_display = f"\u20b9{request.product_price:,.0f}"
    status_text = request.status.value.replace("_", " ").title()
    return NotificationPayload(
        title=f"Purchase {status_text}",
        body=f"{request.product_name} — {price_display} was {status_text.lower()}",
        data={
            "request_id": str(request.id),
            "status": request.status.value,
            "type": "approval_result",
        },
    )


# ---------------------------------------------------------------------------
# Delivery tracker — 3x retry with exponential backoff
# ---------------------------------------------------------------------------

async def _send_fcm_push_with_retry(
    fcm_token: str,
    payload: NotificationPayload,
) -> bool:
    """Attempt to send an FCM push with up to 3 retries and exponential backoff.
    Returns True if delivery succeeded.
    """
    for attempt in range(1, MAX_RETRIES + 1):
        try:
            await _send_fcm_push(fcm_token, payload)
            return True
        except Exception:
            if attempt == MAX_RETRIES:
                logger.error(
                    f"FCM delivery failed after {MAX_RETRIES} attempts: "
                    f"token={fcm_token[:20]}..."
                )
                return False
            wait = RETRY_BACKOFF_BASE ** attempt
            logger.warning(
                f"FCM delivery attempt {attempt} failed, retrying in {wait}s..."
            )
            await asyncio.sleep(wait)
    return False


async def _send_fcm_push(
    fcm_token: str,
    payload: NotificationPayload,
) -> None:
    """Send FCM push notification. Stub for development.
    Replace with firebase_admin.messaging in production.
    """
    logger.info(f"FCM push \u2192 {fcm_token[:20]}... | {payload.title}: {payload.body}")
    # Production implementation:
    # from firebase_admin import messaging
    # message = messaging.Message(
    #     notification=messaging.Notification(title=payload.title, body=payload.body),
    #     data=payload.data,
    #     token=fcm_token,
    # )
    # messaging.send(message)


# ---------------------------------------------------------------------------
# Public API — called by the approval engine
# ---------------------------------------------------------------------------

async def notify_approvers(
    db: AsyncSession,
    request: ApprovalRequest,
    approver_ids: list[uuid.UUID],
) -> None:
    """Send push notifications to all approvers for a new approval request.
    Uses dual-channel delivery: FCM push + WebSocket (WebSocket handled by caller).
    """
    payload = render_approval_request_notification(request)

    result = await db.execute(
        select(Device).where(Device.user_id.in_(approver_ids))
    )
    devices = result.scalars().all()

    for device in devices:
        await _send_fcm_push_with_retry(device.fcm_token, payload)


async def notify_shopper_result(
    db: AsyncSession,
    request: ApprovalRequest,
) -> None:
    """Notify the shopper that their request has been resolved."""
    payload = render_approval_result_notification(request)

    result = await db.execute(
        select(Device).where(Device.user_id == request.shopper_id)
    )
    devices = result.scalars().all()

    for device in devices:
        await _send_fcm_push_with_retry(device.fcm_token, payload)
